const supabase = require("../lib/supabase");

exports.submitContribution = async (req, res) => {
  const { userId, userEmail, userName, songId, changeType, originalText, suggestedText, notes } = req.body;

  if (!userId || !songId || !suggestedText) {
    return res.status(400).json({ error: "userId, songId, and suggestedText are required." });
  }

  const { data, error } = await supabase
    .from("contributions")
    .insert([{
      user_id: userId,
      user_email: userEmail,
      user_name: userName,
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
  const { userId } = req.params;
  if (!userId) return res.status(400).json({ error: "userId is required." });

  const { data, error } = await supabase
    .from("contributions")
    .select("id, song_id, change_type, status, created_at, suggested_text")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};
