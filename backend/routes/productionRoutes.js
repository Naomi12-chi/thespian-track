const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const checkProductionRole = require("../middleware/checkProductionRole");
const controller = require("../controllers/productionController");

router.use(verifyToken);

router.post("/", controller.createProduction);
router.get("/my", controller.getMyProductions);
router.get("/:productionId", controller.getProduction);

router.patch("/:productionId", checkProductionRole("admin"), controller.updateProduction);
router.delete("/:productionId", checkProductionRole("admin"), controller.deleteProduction);

router.post("/:productionId/members", checkProductionRole("admin"), controller.addMember);
router.get("/:productionId/members", checkProductionRole(), controller.listMembers);
router.patch("/:productionId/members/:memberId", checkProductionRole("admin"), controller.updateMemberRole);
router.delete("/:productionId/members/:memberId", checkProductionRole("admin"), controller.removeMember);

module.exports = router;
