const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const {
    saveReflection,
    getReflection
} = require("../controllers/reflectionController");

router.post("/", verifyToken, saveReflection);
router.get("/:date", verifyToken, getReflection);

module.exports = router;