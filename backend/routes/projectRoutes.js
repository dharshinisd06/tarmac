const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes below require a valid JWT
router.use(protect);

// @route   POST /api/projects
// @desc    Create a new project owned by the logged-in user
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: "Error creating project", error: error.message });
  }
});

// @route   GET /api/projects
// @desc    Get all projects belonging to the logged-in user, each with task stats
//          (totalTasks, doneTasks, overdueTasks, completionPercent) attached.
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 });

    // Attach stats per project. For a small personal-scale app, N separate
    // aggregations (one per project) is simple and easy to reason about;
    // at larger scale this would be rewritten as a single aggregation pipeline
    // with a $lookup from tasks -> projects to avoid the N+1 query pattern.
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ project: project._id });

        const totalTasks = tasks.length;
        const doneTasks = tasks.filter((t) => t.status === "Done").length;
        const today = new Date(new Date().toDateString()); // midnight today, for a clean date-only comparison
        const overdueTasks = tasks.filter(
          (t) => t.status !== "Done" && new Date(t.dueDate) < today
        ).length;

        const completionPercent =
          totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

        return {
          ...project.toObject(),
          totalTasks,
          doneTasks,
          overdueTasks,
          completionPercent,
        };
      })
    );

    res.json(projectsWithStats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching projects", error: error.message });
  }
});

// @route   GET /api/projects/:id
// @desc    Get a single project by id (only if owned by logged-in user)
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Error fetching project", error: error.message });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update a project's name/description
router.put("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    project.name = req.body.name ?? project.name;
    project.description = req.body.description ?? project.description;

    const updated = await project.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating project", error: error.message });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete a project AND its associated tasks (cascade delete)
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Cascade delete: remove all tasks tied to this project first
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: "Project and its tasks deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting project", error: error.message });
  }
});

module.exports = router;
