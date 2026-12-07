const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const feature = require("../controllers/featureController");
router.post("/scans", protect, feature.createScan);
router.get("/dashboard", protect, feature.getDashboard);
router.post("/reports", protect, feature.createReport);
router.get("/guides", protect, feature.getGuides);
router.get("/scenarios", protect, feature.getScenarios);
module.exports = router;
