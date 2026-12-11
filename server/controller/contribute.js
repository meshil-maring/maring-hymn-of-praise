const supabase = require("../lib/supabase");

const getAuthenticatedUser = async (req) => {
  const authorization = req.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;

  const { data, error } = await supabase.auth.getUser(
    authorization.slice("Bearer ".length)
  );
  if (error) return null;
  return data.user;
};

exports.submitContribution = async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Contributor login is required." });

  const { songId, changeType, originalText, suggestedText, notes } = req.body;

  if (!songId || !suggestedText) {
    return res.status(400).json({ error: "songId and suggestedText are required." });
  }

  const { data, error } = await supabase
    .from("contributions")
    .insert([{
      user_id: user.id,
      user_email: user.email,
      user_name: user.user_metadata?.name || user.email,
      song_id: Number(songId),
      change_type: changeType || "other",
      original_text: originalText || null,
      suggested_text: suggestedText,
      notes: notes || null,
      status: "pending",
    }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

exports.getUserContributions = async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Contributor login is required." });

  const { data, error } = await supabase
    .from("contributions")
    .select("id, song_id, change_type, status, created_at, suggested_text")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};
