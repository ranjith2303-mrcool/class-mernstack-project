const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "User ID is required"],
      trim: true,
      index: true
    },
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Task description is required"],
      trim: true
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending"
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    teamId: {
      type: String,
      default: "",
      trim: true
    },
    teamName: {
      type: String,
      default: "",
      trim: true
    },
    projectId: {
      type: String,
      default: "",
      trim: true
    },
    projectName: {
      type: String,
      default: "",
      trim: true
    },
    dueDate: {
      type: Date,
      default: null
    },
    createdBy: {
      type: String,
      default: "",
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
