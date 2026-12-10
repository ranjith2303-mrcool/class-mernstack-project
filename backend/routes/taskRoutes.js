const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const authmiddleware = require("../middleware/authmiddleware");

const {
  getTasks,
  getTasksByUserId,
  getTaskUserIds,
  getAssignees,
  createTask,
  updateTask,
  deleteTask
} = require("../controller/taskController");

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id role");
      if (user) {
        req.user = { id: user._id, role: user.role };
      }
    }
  } catch {
    // Proceed without req.user if token is missing/invalid
  }
  next();
};

router.get("/", getTasks);
router.get("/users", getTaskUserIds);
router.get("/assignees", getAssignees);
router.get("/user/:userId", getTasksByUserId);
router.post("/", optionalAuth, createTask);
router.patch("/:id", authmiddleware, updateTask);
router.delete("/:id", authmiddleware, deleteTask);

module.exports = router;
