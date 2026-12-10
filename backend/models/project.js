const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true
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
    status: {
      type: String,
      enum: ["planning", "active", "completed", "on-hold"],
      default: "active"
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
