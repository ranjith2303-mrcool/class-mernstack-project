const Team = require("../models/team");

const getTeams = async (req, res, next) => {
  try {
    const teams = await Team.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: teams.length,
      data: teams
    });
  } catch (error) {
    next(error);
  }
};

const createTeam = async (req, res, next) => {
  try {
    const { name, description, members } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required"
      });
    }

    const team = await Team.create({
      name: String(name).trim(),
      description: String(description || "").trim(),
      members: Array.isArray(members) ? members : []
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully",
      data: team
    });
  } catch (error) {
    next(error);
  }
};

const updateTeam = async (req, res, next) => {
  try {
    const { name, description, members } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (Array.isArray(members)) updates.members = members;

    const updated = await Team.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Team updated in MongoDB",
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

const deleteTeam = async (req, res, next) => {
  try {
    const deleted = await Team.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Team deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTeams,
  createTeam,
  updateTeam,
  deleteTeam
};
