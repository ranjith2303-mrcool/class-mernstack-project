const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, trim: true },
    name: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    roleInTeam: { type: String, default: "Member", trim: true }
  },
  { _id: false }
);

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    members: {
      type: [teamMemberSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team", teamSchema);
