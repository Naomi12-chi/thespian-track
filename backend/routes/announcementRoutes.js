const router = require("express").Router({ mergeParams: true });
const verifyToken = require("../middleware/verifyToken");
const checkProductionRole = require("../middleware/checkProductionRole");
const controller = require("../controllers/announcementController");

router.use(verifyToken);

router.get("/", checkProductionRole(), controller.listAnnouncements);
router.get("/:announcementId", checkProductionRole(), controller.getAnnouncementById);
router.post("/", checkProductionRole("admin", "director", "stageManager"), controller.createAnnouncement);
router.patch("/:announcementId", checkProductionRole("admin", "director", "stageManager"), controller.updateAnnouncement);
router.delete("/:announcementId", checkProductionRole("admin", "director"), controller.deleteAnnouncement);

module.exports = router;
