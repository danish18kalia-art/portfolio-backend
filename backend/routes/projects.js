const express = require("express");
const router = express.Router();
const Project = require("../models/Project");
const { protect } = require("../middleware/auth");

// Get all projects (public)
router.get("/", async (req, res) => {
  const projects = await Project.find().populate("createdBy", "name email");
  res.json(projects);
});

// Create project (authenticated)
router.post("/", protect, async (req, res) => {
  const { title, description, link } = req.body;
  const project = await Project.create({ title, description, link, createdBy: req.user._id });
  res.status(201).json(project);
});

// Update project
router.put("/:id", protect, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (project.createdBy.toString() !== req.user._id.toString()) 
    return res.status(401).json({ message: "Not authorized" });

  Object.assign(project, req.body);
  await project.save();
  res.json(project);
});

// Delete project
router.delete("/:id", protect, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (project.createdBy.toString() !== req.user._id.toString()) 
    return res.status(401).json({ message: "Not authorized" });

  await project.remove();
  res.json({ message: "Project removed" });
});

module.exports = router;
