const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const User = require("../models/user");
const Task = require("../models/task");
const Team = require("../models/team");
const Project = require("../models/project");
const Settings = require("../models/settings");

const getusers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({
      success: true,
      message: "data fetched",
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getuserbyId = async (req, res) => {
  try {
    const userdata = await User.findById(req.user.id).select("-password");

    res.status(200).json({
      success: true,
      message: "data fetched successfully",
      data: userdata
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const updateuserprofile = async (req, res, next) => {
  try {
    const { id, name, email, age, role } = req.body;

    const update = {};
    if (id === undefined) {
      return res.status(400).json({
        success: false,
        message: "need id to update"
      });
    }
    if (name !== undefined) update.name = String(name).trim();
    if (email !== undefined) update.email = String(email).trim().toLowerCase();
    if (age !== undefined) update.age = Number(age);
    if (role !== undefined && ["user", "admin"].includes(role)) update.role = role;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update || no new data to update"
      });
    }

    const updateduser = await User.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true
    }).select("-password");

    if (!updateduser) {
      return res.status(404).json({
        success: false,
        message: "no user id found"
      });
    }
    res.status(200).json({
      success: true,
      message: "data updated",
      data: updateduser
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image"
      });
    }

    const fileExtension = req.file.mimetype.split("/")[1] || "png";
    const uploadDir = path.join(__dirname, "..", "uploads", "profile-photos", String(req.user.id));
    fs.mkdirSync(uploadDir, { recursive: true });

    const filename = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, req.file.buffer);

    const relativeKey = `/uploads/profile-photos/${req.user.id}/${filename}`;
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { profilePhotoKey: relativeKey },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo uploaded successfully",
      imageKey: relativeKey
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);
    next(error);
  }
};

const getProfilePhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (!user.profilePhotoKey) {
      return res.status(200).json({
        success: true,
        message: "No profile photo uploaded yet",
        imageUrl: null
      });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const imageUrl = `${baseUrl}${user.profilePhotoKey}`;

    return res.status(200).json({
      success: true,
      message: "Profile photo retrieved successfully",
      imageUrl
    });
  } catch (error) {
    console.error("Profile photo retrieval error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve profile photo"
    });
  }
};

const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      adminCount,
      totalTasks,
      pendingTasks,
      completedTasks,
      totalTeams,
      totalProjects
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      Task.countDocuments(),
      Task.countDocuments({ status: "pending" }),
      Task.countDocuments({ status: "completed" }),
      Team.countDocuments(),
      Project.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        adminCount,
        totalTasks,
        pendingTasks,
        completedTasks,
        totalTeams,
        totalProjects
      }
    });
  } catch (error) {
    next(error);
  }
};

const getPublicSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: "global" });
    if (!settings) {
      settings = await Settings.create({ key: "global" });
    }
    return res.status(200).json({
      success: true,
      data: {
        workspaceName: settings.workspaceName,
        allowRegistrations: settings.allowRegistrations,
        maintenanceMode: settings.maintenanceMode,
        maxTasksPerUser: settings.maxTasksPerUser
      }
    });
  } catch (error) {
    next(error);
  }
};

const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: "global" });
    if (!settings) {
      settings = await Settings.create({ key: "global" });
    }
    return res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const {
      workspaceName,
      supportEmail,
      allowRegistrations,
      maintenanceMode,
      defaultUserRole,
      maxTasksPerUser
    } = req.body;

    const updates = {};
    if (workspaceName !== undefined) updates.workspaceName = String(workspaceName).trim();
    if (supportEmail !== undefined) updates.supportEmail = String(supportEmail).trim();
    if (allowRegistrations !== undefined) updates.allowRegistrations = Boolean(allowRegistrations);
    if (maintenanceMode !== undefined) updates.maintenanceMode = Boolean(maintenanceMode);
    if (defaultUserRole !== undefined && ["user", "admin"].includes(defaultUserRole)) {
      updates.defaultUserRole = defaultUserRole;
    }
    if (maxTasksPerUser !== undefined) updates.maxTasksPerUser = Number(maxTasksPerUser);

    const settings = await Settings.findOneAndUpdate(
      { key: "global" },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Settings saved to MongoDB",
      data: settings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getusers,
  getuserbyId,
  updateuserprofile,
  deleteUser,
  uploadProfilePhoto,
  getProfilePhoto,
  getAdminStats,
  getPublicSettings,
  getSettings,
  updateSettings
};
