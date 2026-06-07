const supabase = require("../lib/supabase");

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
