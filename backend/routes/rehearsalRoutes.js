const router = require("express").Router({ mergeParams: true });
const verifyToken = require("../middleware/verifyToken");
const checkProductionRole = require("../middleware/checkProductionRole");
const controller = require("../controllers/rehearsalController");

router.use(verifyToken);

router.get("/", checkProductionRole(), controller.listRehearsals);
router.get("/:rehearsalId", checkProductionRole(), controller.getRehearsal);
router.post("/", checkProductionRole("admin", "director", "stageManager"), controller.createRehearsal);
router.patch("/:rehearsalId", checkProductionRole("admin", "director", "stageManager"), controller.updateRehearsal);
router.delete("/:rehearsalId", checkProductionRole("admin", "director"), controller.deleteRehearsal);

module.exports = router;
