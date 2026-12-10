const Task = require("../models/task");
const User = require("../models/user");

const seedDefaultTasksIfEmpty = async () => {
  try {
    const count = await Task.countDocuments();
    if (count > 0) return;

    const existingUsers = await User.find().select("_id name").limit(3);
    const seedTasks = [];

    existingUsers.forEach((user, idx) => {
      const uid = String(user._id);
      seedTasks.push(
        {
          userId: uid,
          title: `Complete profile setup for ${user.name}`,
          description: `Verify account details, update contact preferences, and confirm local environment configuration for user ${user.name} (${uid}).`,
          status: "in-progress",
          priority: "high"
        },
        {
          userId: uid,
          title: `Review weekly project deliverables`,
          description: `Check assigned sprint items, verify API endpoints on localhost:5001, and mark completed milestones before the end-of-week review.`,
          status: idx % 2 === 0 ? "pending" : "completed",
          priority: "medium"
        }
      );
    });

    seedTasks.push(
      {
        userId: "user101",
        title: "Setup local MongoDB database",
        description: "Connect the Express backend to mongodb://localhost:27017/mern-stack and verify collections are created properly without Atlas.",
        status: "completed",
        priority: "high"
      },
      {
        userId: "user101",
        title: "Build user search in Tasks page",
        description: "Implement a search bar in Tasks.jsx where entering a User ID fetches all tasks belonging to that user and displays their descriptions on click.",
        status: "in-progress",
        priority: "high"
      },
      {
        userId: "user101",
        title: "Clean up browser console warnings",
        description: "Audit all React components and API calls to ensure zero uncaught promise rejections or undefined property accesses appear in the console.",
        status: "pending",
        priority: "medium"
      },
      {
        userId: "user102",
        title: "Design dashboard summary cards",
        description: "Create responsive status cards showing total tasks, pending count, and completed tasks for the logged-in user.",
        status: "pending",
        priority: "medium"
      },
      {
        userId: "user102",
        title: "Test authentication flow",
        description: "Verify register and login endpoints return valid JWT tokens and redirect users to their respective dashboards.",
        status: "completed",
        priority: "low"
      }
    );

    await Task.insertMany(seedTasks);
  } catch (error) {
    console.error("Task seeding skipped:", error.message);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const filter = {};
    if (userId && userId.trim()) {
      filter.userId = userId.trim();
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

const getTasksByUserId = async (req, res, next) => {
  try {
    const userId = (req.params.userId || "").trim();
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const tasks = await Task.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

const getTaskUserIds = async (req, res, next) => {
  try {
    const userIds = await Task.distinct("userId");
    return res.status(200).json({
      success: true,
      data: userIds
    });
  } catch (error) {
    next(error);
  }
};

const getAssignees = async (req, res, next) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .select("_id name email")
      .sort({ name: 1 });
    return res.status(200).json({
      success: true,
      data: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email
      }))
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const {
      userId,
      title,
      description,
      status,
      priority,
      teamId,
      teamName,
      projectId,
      projectName,
      dueDate
    } = req.body;
    if (!userId || !title || !description) {
      return res.status(400).json({
        success: false,
        message: "userId, title, and description are required"
      });
    }

    const task = await Task.create({
      userId: String(userId).trim(),
      title: String(title).trim(),
      description: String(description).trim(),
      status: status || "pending",
      priority: priority || "medium",
      teamId: String(teamId || "").trim(),
      teamName: String(teamName || "").trim(),
      projectId: String(projectId || "").trim(),
      projectName: String(projectName || "").trim(),
      dueDate: dueDate ? new Date(dueDate) : null,
      createdBy: req.user ? String(req.user.id) : String(userId).trim()
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const requesterId = req.user ? String(req.user.id) : "";
    const isAdmin = req.user?.role === "admin";
    const isOwner =
      requesterId &&
      (String(existing.userId) === requesterId ||
        String(existing.createdBy) === requesterId);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own tasks"
      });
    }

    const {
      userId,
      title,
      description,
      status,
      priority,
      teamId,
      teamName,
      projectId,
      projectName,
      dueDate
    } = req.body;
    const updates = {};
    if (isAdmin && userId !== undefined) updates.userId = String(userId).trim();
    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (teamId !== undefined) updates.teamId = String(teamId).trim();
    if (teamName !== undefined) updates.teamName = String(teamName).trim();
    if (projectId !== undefined) updates.projectId = String(projectId).trim();
    if (projectName !== undefined) updates.projectName = String(projectName).trim();
    if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;

    const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const requesterId = req.user ? String(req.user.id) : "";
    const isAdmin = req.user?.role === "admin";
    const isOwner =
      requesterId &&
      (String(existing.userId) === requesterId ||
        String(existing.createdBy) === requesterId);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own tasks"
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  seedDefaultTasksIfEmpty,
  getTasks,
  getTasksByUserId,
  getTaskUserIds,
  getAssignees,
  createTask,
  updateTask,
  deleteTask
};
