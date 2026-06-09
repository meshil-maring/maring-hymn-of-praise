const supabase = require("../lib/supabase");

exports.home = async (req, res) => {
  const { data, error } = await supabase.from("songs").select("*");

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
};
