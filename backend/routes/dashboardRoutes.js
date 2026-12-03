const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const controller = require("../controllers/rehearsalController");
const announcementController = require("../controllers/announcementController");


router.use(verifyToken);

router.get("/rehearsal-count", controller.getMyRehearsalCount);
router.get("/upcoming-rehearsals-count", controller.getMyUpcomingRehearsalsCount);
router.get("/attendance-rate", controller.getMyAttendanceRate);
router.get("/announcements", announcementController.getMyAnnouncements);


module.exports = router;