const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const requireSystemRole = require("../middleware/requireSystemRole");
const controller = require("../controllers/userController");

router.use(verifyToken);

router.get("/me", controller.getMyProfile);
router.patch("/me", controller.updateMyProfile);
router.get("/me/productions", controller.getMyProductions);

router.post("/lecturers", requireSystemRole("superAdmin"), controller.createLecturer);
router.get("/", requireSystemRole("superAdmin", "lecturer"), controller.listUsers);
router.patch("/:userId/system-role", requireSystemRole("superAdmin"), controller.changeSystemRole);
router.patch("/:userId/status", requireSystemRole("superAdmin"), controller.setUserActiveStatus);

module.exports = router;
    