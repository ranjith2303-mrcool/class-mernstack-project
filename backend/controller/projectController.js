const Project = require("../models/project");

const getProjects = async (req, res, next) => {
  try {
    const { teamId } = req.query;
    const filter = {};
    if (teamId && String(teamId).trim()) {
      filter.teamId = String(teamId).trim();
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const { name, description, teamId, teamName, status, priority } = req.body;
    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: "Project name and description are required"
      });
    }

    const project = await Project.create({
      name: String(name).trim(),
      description: String(description).trim(),
      teamId: String(teamId || "").trim(),
      teamName: String(teamName || "").trim(),
      status: status || "active",
      priority: priority || "medium"
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project
    });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { name, description, teamId, teamName, status, priority } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (teamId !== undefined) updates.teamId = String(teamId).trim();
    if (teamName !== undefined) updates.teamName = String(teamName).trim();
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;

    const updated = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated in MongoDB",
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject
};
