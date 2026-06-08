const fs = require("fs");
const path = require("path");
const supabase = require("../lib/supabase");

const TUNE_DIR = path.join(__dirname, "../Tune");
const SUPPORTED_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const BASE_URL = process.env.SERVER_URL || "https://maring-hymn-of-praise-server.onrender.com";

exports.song = async (req, res) => {
  const songId = parseInt(req.params.id);

  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .eq("id", songId)
    .single();

  if (error) return res.status(404).json({ error: error.message });

  res.json(data);
};

// Returns ordered list of local tune image URLs for a song.
// Looks for: {id}.jpg, {id}.1.jpg, {id}.2.jpg, ...
exports.songTuneImages = (req, res) => {
  const songId = parseInt(req.params.id);
  if (isNaN(songId)) return res.status(400).json({ error: "Invalid song id" });

  const urls = [];

  // Primary image: {id}.ext
  for (const ext of SUPPORTED_EXTS) {
    const file = `${songId}${ext}`;
    if (fs.existsSync(path.join(TUNE_DIR, file))) {
      urls.push(`${BASE_URL}/tunes/${file}`);
      break;
    }
  }

  // Variant images: {id}.1.ext, {id}.2.ext, ...
  for (let variant = 1; variant <= 20; variant++) {
    let found = false;
    for (const ext of SUPPORTED_EXTS) {
      const file = `${songId}.${variant}${ext}`;
      if (fs.existsSync(path.join(TUNE_DIR, file))) {
        urls.push(`${BASE_URL}/tunes/${file}`);
        found = true;
        break;
      }
    }
    if (!found) break;
  }

  res.json({ images: urls });
};
