const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    addPlannerTask,
    getPlannerTasks,
    updatePlannerTask,
    completePlannerTask,
    deletePlannerTask
} = require("../controllers/plannerController");

router.post("/", verifyToken, addPlannerTask);
router.get("/:date", verifyToken, getPlannerTasks);
router.put("/:id", verifyToken, updatePlannerTask);
router.put("/:id/complete", verifyToken, completePlannerTask);
router.delete("/:id", verifyToken, deletePlannerTask);

module.exports = router;