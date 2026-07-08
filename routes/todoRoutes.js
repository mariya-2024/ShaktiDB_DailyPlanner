const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    addTodo,
    getTodos,
    updateTodo,
    completeTodo,
    deleteTodo
} = require("../controllers/todoController");

router.post("/", verifyToken, addTodo);

router.get("/", verifyToken, getTodos);

router.put("/:id", verifyToken, updateTodo);

router.put("/:id/complete", verifyToken, completeTodo);

router.delete("/:id", verifyToken, deleteTodo);

module.exports = router;