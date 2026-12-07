const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const profile = require("../controllers/profileController");
router.get("/profile", protect, profile.getProfile);
router.put("/profile", protect, profile.updateProfile);
module.exports = router;
