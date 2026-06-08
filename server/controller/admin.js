exports.adminLogin = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const validUsername = process.env.ADMIN_USERNAME;
  const validPassword = process.env.ADMIN_PASSWORD;

  if (!validUsername || !validPassword) {
    return res.status(500).json({ error: "Admin credentials not configured." });
  }

  if (username === validUsername && password === validPassword) {
    // Simple time-limited token — enough to stop hardcoded client-side bypass
    const token = Buffer.from(`${username}:${Date.now()}:${validPassword}`).toString("base64");
    return res.json({ token });
  }

  res.status(401).json({ error: "Invalid username or password." });
};
