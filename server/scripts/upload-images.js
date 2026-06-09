const path = require("path");
const fs = require("fs");
const AdmZip = require("adm-zip");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const BUCKET = "song-images";
const SUPPORTED_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node scripts/upload-images.js <path-to-zip-or-folder>");
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

// Parse filenames like "1.jpg", "11.1.jpg", "152.jpg"
// Returns { songId, variant } or null if not a valid image name
function parseName(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (!SUPPORTED_EXTS.includes(ext)) return null;

  const base = path.basename(filename, ext); // e.g. "11.1" or "42"
  const parts = base.split(".");

  if (parts.length === 1 && /^\d+$/.test(parts[0])) {
    return { songId: parseInt(parts[0], 10), variant: 0, ext };
  }
  if (parts.length === 2 && /^\d+$/.test(parts[0]) && /^\d+$/.test(parts[1])) {
    return { songId: parseInt(parts[0], 10), variant: parseInt(parts[1], 10), ext };
  }
  return null;
}

// Collect { parsed, buffer } from a folder
function collectFromFolder(folderPath) {
  const files = fs.readdirSync(folderPath);
  const result = [];
  for (const file of files) {
    const parsed = parseName(file);
    if (!parsed) continue;
    const buffer = fs.readFileSync(path.join(folderPath, file));
    result.push({ parsed, name: file, buffer });
  }
  return result;
}

// Collect { parsed, buffer } from a zip
function collectFromZip(zipPath) {
  const zip = new AdmZip(zipPath);
  const result = [];
  for (const entry of zip.getEntries()) {
    if (entry.isDirectory) continue;
    const parsed = parseName(entry.name);
    if (!parsed) continue;
    result.push({ parsed, name: entry.name, buffer: entry.getData() });
  }
  return result;
}

async function ensureBucket() {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === BUCKET);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET, { public: true });
    if (error) throw new Error(`Failed to create bucket: ${error.message}`);
    console.log(`Created bucket "${BUCKET}"`);
  }
}

async function uploadImage(songId, variant, ext, buffer) {
  const filePath = variant === 0 ? `${songId}${ext}` : `${songId}.${variant}${ext}`;
  const contentType = MIME[ext] || "image/jpeg";

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, buffer, { contentType, upsert: true });

  if (error) throw new Error(`Upload failed for ${filePath}: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

async function updateSong(songId, imageUrl) {
  const { error } = await supabase
    .from("songs")
    .update({ image: imageUrl })
    .eq("id", songId);

  if (error) throw new Error(`DB update failed for song ${songId}: ${error.message}`);
}

async function main() {
  const resolved = path.resolve(inputPath);

  if (!fs.existsSync(resolved)) {
    console.error(`Path not found: ${resolved}`);
    process.exit(1);
  }

  const stat = fs.statSync(resolved);
  let items;

  if (stat.isDirectory()) {
    console.log(`Reading folder: ${resolved}`);
    items = collectFromFolder(resolved);
  } else {
    console.log(`Reading zip: ${resolved}`);
    try {
      items = collectFromZip(resolved);
    } catch {
      console.error("Could not open zip file. Check the path and try again.");
      process.exit(1);
    }
  }

  if (items.length === 0) {
    console.error(
      "No valid image files found. Images must be named by song ID (e.g. 1.jpg, 42.png, 11.1.jpg)."
    );
    process.exit(1);
  }

  await ensureBucket();

  // Only update the DB image field for the primary image (variant === 0).
  // Variant images (e.g. 11.1.jpg) are uploaded to storage but don't overwrite the DB entry.
  console.log(`Found ${items.length} image(s). Uploading...\n`);

  let ok = 0;
  let fail = 0;

  for (const { parsed, name, buffer } of items) {
    const { songId, variant, ext } = parsed;
    try {
      const url = await uploadImage(songId, variant, ext, buffer);
      if (variant === 0) {
        await updateSong(songId, url);
        console.log(`[OK]   ${name} → song ${songId} updated`);
      } else {
        console.log(`[OK]   ${name} → uploaded (variant, DB not updated)`);
      }
      ok++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      fail++;
    }
  }

  console.log(`\nDone: ${ok} succeeded, ${fail} failed.`);
}

main();
