const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true
    },
    workspaceName: {
      type: String,
      default: "MERN Admin Workspace",
      trim: true
    },
    supportEmail: {
      type: String,
      default: "admin@mernworkspace.local",
      trim: true
    },
    allowRegistrations: {
      type: Boolean,
      default: true
    },
    maintenanceMode: {
      type: Boolean,
      default: false
    },
    defaultUserRole: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    maxTasksPerUser: {
      type: Number,
      default: 25,
      min: 1,
      max: 500
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);
