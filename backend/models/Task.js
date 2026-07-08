const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    }, //
    description: {
      type: String,
      required: true,
    }, //
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    }, //
    dueDate: {
      type: Date,
      required: true,
    }, //
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, //
  },
  { timestamps: true },
);

// Adding indexes to optimize the required filtering queries
taskSchema.index({ status: 1 });
taskSchema.index({ owner: 1 });

module.exports = mongoose.model("Task", taskSchema);
