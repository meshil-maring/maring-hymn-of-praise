const { createClient } = require("@supabase/supabase-js");

const createAuthClient = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const sessionResponse = (session, user) => ({
  accessToken: session?.access_token,
  refreshToken: session?.refresh_token,
  user: {
    id: user?.id,
    email: user?.email,
    name: user?.user_metadata?.name || "",
  },
});

exports.signup = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password, name } = req.body;

  if (!email || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      error: "A valid email and a password of at least 8 characters are required.",
    });
  }
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Your name is required." });
  }

  const { data, error } = await createAuthClient().auth.signUp({
    email,
    password,
    options: { data: { name: name.trim() } },
  });

  if (error) {
    return res.status(400).json({ error: "Unable to create account with those details." });
  }

  res.status(201).json({
    ...sessionResponse(data.session, data.user),
    confirmationRequired: !data.session,
  });
};

exports.login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;
  if (!email || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const { data, error } = await createAuthClient().auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.session || !data.user) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }

  res.json(sessionResponse(data.session, data.user));
};

exports.sendPasswordResetOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!email) return res.status(400).json({ error: "A valid email is required." });

  const { error } = await createAuthClient().auth.resetPasswordForEmail(email);
  if (error) {
    return res.status(400).json({ error: "Unable to send a password reset code." });
  }

  res.json({ message: "If an account exists for that email, a reset code was sent." });
};

exports.resetPassword = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { token, password } = req.body;
  if (
    !email ||
    typeof token !== "string" ||
    !token.trim() ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      error: "Email, reset code, and a password of at least 8 characters are required.",
    });
  }

  const client = createAuthClient();
  const { data, error } = await client.auth.verifyOtp({
    email,
    token: token.trim(),
    type: "recovery",
  });
  if (error || !data.session) {
    return res.status(400).json({ error: "The reset code is invalid or expired." });
  }

  const { error: updateError } = await client.auth.updateUser({ password });
  if (updateError) {
    return res.status(400).json({ error: "Unable to update the password." });
  }

  res.json({ message: "Password updated. You can now sign in." });
};

exports.googleAuthUrl = (req, res) => {
  const redirectTo = req.body.redirectTo;
  const allowedRedirects = new Set([
    "maring-hymn-of-praise://auth/callback",
    "https://maring-hymn-of-praise.vercel.app/auth/callback",
  ]);
  if (typeof redirectTo !== "string" || !allowedRedirects.has(redirectTo)) {
    return res.status(400).json({ error: "Invalid Google sign-in redirect." });
  }

  const authUrl = new URL("/auth/v1/authorize", process.env.SUPABASE_URL);
  authUrl.searchParams.set("provider", "google");
  authUrl.searchParams.set("redirect_to", redirectTo);
  authUrl.searchParams.set("apikey", process.env.SUPABASE_ANON_KEY);

  res.json({ url: authUrl.toString() });
};

exports.currentUser = async (req, res) => {
  const authorization = req.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication is required." });
  }

  const { data, error } = await createAuthClient().auth.getUser(
    authorization.slice("Bearer ".length)
  );
  if (error || !data.user) {
    return res.status(401).json({ error: "The login session is invalid." });
  }

  res.json({
    user: {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name || "",
    },
  });
};
