const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { createTask, deleteTask, getToday, listTasks, toggleTask, updateTask } = require("../controllers/taskController");

const router = express.Router();

router.get("/", asyncHandler(listTasks));
router.get("/today", getToday);
router.post("/", asyncHandler(createTask));
router.put("/:taskId", asyncHandler(updateTask));
router.patch("/:taskId/toggle-complete", asyncHandler(toggleTask));
router.delete("/:taskId", asyncHandler(deleteTask));

module.exports = router;