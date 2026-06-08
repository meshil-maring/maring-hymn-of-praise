const { createClient } = require("@supabase/supabase-js");

exports.signup = async (req, res) => {
  const { email, name } = req.body;

  if (!email) return res.status(400).json({ error: "Email is required" });

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      data: { name },
    },
  });

  if (error) return res.status(500).json({ error: error.message });

  res.json({ message: "OTP sent to " + email });
};
