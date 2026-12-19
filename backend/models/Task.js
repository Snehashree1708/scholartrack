const crypto = require("crypto");
const mongoose = require("mongoose");

const priorities = ["Urgent", "High", "Medium", "Low"];
const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

const taskSchema = new mongoose.Schema(
  {
    id: { type: String, default: () => crypto.randomUUID(), unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", trim: true, maxlength: 1200 },
    due_date: {
      type: String,
      required: true,
      validate: {
        validator: (value) => dateOnlyPattern.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)),
        message: "due_date must use YYYY-MM-DD format",
      },
    },
    priority: { type: String, enum: priorities, default: "Medium" },
    completed: { type: Boolean, default: false },
    created_at: { type: String, default: () => new Date().toISOString() },
    updated_at: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, collection: "tasks" },
);

taskSchema.index({ completed: 1, due_date: 1 });

module.exports = mongoose.model("Task", taskSchema);