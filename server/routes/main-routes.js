const { Router } = require("express");
const router = Router();

const { home } = require("../controller/home");
const { song, songTuneImages } = require("../controller/song");
const { signup } = require("../controller/signup");
const { assetLinks } = require("../controller/asset-links");
const { submitContribution, getUserContributions } = require("../controller/contribute");
const { adminLogin } = require("../controller/admin");

router.get("/", home);
router.get("/song/:id", song);
router.get("/song/:id/tune", songTuneImages);
router.post("/auth/send-otp", signup);
router.get("/.well-known/assetlinks.json", assetLinks);
router.post("/contribute", submitContribution);
router.get("/contribute/user/:userId", getUserContributions);
router.post("/admin/login", adminLogin);

module.exports = router;
