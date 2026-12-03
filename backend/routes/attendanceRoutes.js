const router = require("express").Router({ mergeParams: true });
const verifyToken = require("../middleware/verifyToken");
const checkProductionRole = require("../middleware/checkProductionRole");
const controller = require("../controllers/attendanceController");

router.use(verifyToken);

router.get("/me", checkProductionRole(), controller.getMyAttendance);
router.get("/:rehearsalId", checkProductionRole(), controller.getRehearsalAttendance);
router.post("/", checkProductionRole("admin", "director", "stageManager"), controller.markAttendance);

module.exports = router;
