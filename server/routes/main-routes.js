const { Router } = require("express");
const router = Router();

const { home } = require("../controller/home");
const { song, songTuneImages } = require("../controller/song");
const {
  signup,
  login,
  sendPasswordResetOtp,
  resetPassword,
  googleAuthUrl,
  currentUser,
} = require("../controller/signup");
const { assetLinks } = require("../controller/asset-links");
const { submitContribution, getUserContributions } = require("../controller/contribute");
const { adminLogin } = require("../controller/admin");

router.get("/", home);
router.get("/songs", home);
router.get("/song/:id", song);
router.get("/song/:id/tune", songTuneImages);
router.post("/auth/sign-up", signup);
router.post("/auth/sign-in", login);
router.post("/auth/password/forgot", sendPasswordResetOtp);
router.post("/auth/password/reset", resetPassword);
router.post("/auth/google", googleAuthUrl);
router.get("/auth/user", currentUser);
router.get("/.well-known/assetlinks.json", assetLinks);
router.post("/contribute", submitContribution);
router.get("/contribute/user/:userId", getUserContributions);
router.post("/admin/login", adminLogin);

module.exports = router;
