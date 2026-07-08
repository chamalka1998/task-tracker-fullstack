const Task = require("../models/Task");
const Joi = require("joi");

// @desc    Create a new task
// @route   POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const schema = Joi.object({
      title: Joi.string().required(),
      description: Joi.string().required(),
      status: Joi.string().valid("Pending", "In Progress", "Completed"),
      dueDate: Joi.date().required(),
    });

    const { error } = schema.validate(req.body);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const { title, description, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      dueDate,
      owner: req.user._id, // Logged-in user becomes the owner
    });

    // Real-time broadcast
    req.io.emit("taskCreated", task);

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all tasks (with Filtering & Pagination)
// @route   GET /api/tasks
exports.getTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Building query object
    let query = {};

    // RBAC: regular user can only view their own tasks. Admin can view everything.
    if (req.user.role !== "Admin") {
      query.owner = req.user._id;
    } else if (req.query.owner) {
      // Admin optionally filtering by a specific owner
      query.owner = req.query.owner;
    }

    // Optional Filter by Status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .populate("owner", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      tasks,
      page,
      pages: Math.ceil(total / limit),
      totalTasks: total,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "owner",
      "firstName lastName email",
    );

    if (!task) return res.status(404).json({ message: "Task not found" });

    // RBAC Enforcement
    if (
      req.user.role !== "Admin" &&
      task.owner._id.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this task" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // RBAC Enforcement
    if (
      req.user.role !== "Admin" &&
      task.owner.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this task" });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // Real-time broadcast
    req.io.emit("taskUpdated", task);

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // RBAC Enforcement
    if (
      req.user.role !== "Admin" &&
      task.owner.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this task" });
    }

    await task.deleteOne();

    // Real-time broadcast
    req.io.emit("taskDeleted", req.params.id);

    res.json({ message: "Task removed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
