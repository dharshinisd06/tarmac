const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// Helper: verifies the project exists and belongs to the logged-in user.
// Prevents User A from creating/reading/editing tasks under User B's project.
const getOwnedProject = async (projectId, userId) => {
  return await Project.findOne({ _id: projectId, owner: userId });
};

// @route   POST /api/tasks
// @desc    Create a task under a given project
router.post("/", async (req, res) => {
  try {
    const { title, status, assignee, dueDate, project } = req.body;

    if (!title || !dueDate || !project) {
      return res.status(400).json({ message: "title, dueDate, and project are required" });
    }

    const ownedProject = await getOwnedProject(project, req.user._id);
    if (!ownedProject) {
      return res.status(404).json({ message: "Project not found" });
    }

    const task = await Task.create({ title, status, assignee, dueDate, project });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Error creating task", error: error.message });
  }
});

// @route   GET /api/tasks/project/:projectId
// @desc    Get all tasks for a specific project
router.get("/project/:projectId", async (req, res) => {
  try {
    const ownedProject = await getOwnedProject(req.params.projectId, req.user._id);
    if (!ownedProject) {
      return res.status(404).json({ message: "Project not found" });
    }

    const tasks = await Task.find({ project: req.params.projectId }).sort({ dueDate: 1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Error fetching tasks", error: error.message });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task (e.g., change status, reassign, edit due date)
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("project");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Ownership check goes through the parent project
    if (task.project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this task" });
    }

    task.title = req.body.title ?? task.title;
    task.status = req.body.status ?? task.status;
    task.assignee = req.body.assignee ?? task.assignee;
    task.dueDate = req.body.dueDate ?? task.dueDate;

    const updated = await task.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating task", error: error.message });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("project");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this task" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting task", error: error.message });
  }
});

module.exports = router;
