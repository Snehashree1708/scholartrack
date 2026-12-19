const Task = require("../models/Task");

const DEFAULT_TASKS = [
  {
    title: "Algorithm Problem Set #3",
    subject: "CS204 · Algorithms",
    description: "Finish graph traversal questions and add a short complexity note for each solution.",
    dueDays: 2,
    priority: "High",
  },
  {
    title: "Modern Europe Essay Draft",
    subject: "History 208",
    description: "Shape the thesis and collect two primary sources before the first draft review.",
    dueDays: 5,
    priority: "Medium",
  },
  {
    title: "Organic Chemistry Lab Prep",
    subject: "CHEM 112 · Lab",
    description: "Review the safety sheet and pre-lab questions before Thursday's session.",
    dueDays: 1,
    priority: "Urgent",
  },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateValue, days) {
  const date = new Date(`${dateValue}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function serializeTask(task) {
  const value = task.toObject ? task.toObject() : { ...task };
  delete value._id;
  delete value.__v;
  return value;
}

function taskPayload(body) {
  return {
    title: body.title,
    subject: body.subject,
    description: body.description || "",
    due_date: body.due_date,
    priority: body.priority || "Medium",
  };
}

async function seedDefaultTasks() {
  if (await Task.exists({})) return;
  const now = new Date().toISOString();
  await Task.insertMany(DEFAULT_TASKS.map((task) => ({
    title: task.title,
    subject: task.subject,
    description: task.description,
    due_date: addDays(todayIso(), task.dueDays),
    priority: task.priority,
    created_at: now,
    updated_at: now,
  })));
}

async function listTasks(_req, res) {
  const tasks = await Task.find().sort({ completed: 1, due_date: 1, created_at: -1 }).lean();
  res.json(tasks.map(serializeTask));
}

function getToday(_req, res) {
  res.json({ today: todayIso() });
}

async function createTask(req, res) {
  const task = await Task.create(taskPayload(req.body));
  res.status(201).json(serializeTask(task));
}

async function updateTask(req, res) {
  const task = await Task.findOneAndUpdate(
    { id: req.params.taskId },
    { ...taskPayload(req.body), updated_at: new Date().toISOString() },
    { new: true, runValidators: true },
  );
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(serializeTask(task));
}

async function toggleTask(req, res) {
  const task = await Task.findOne({ id: req.params.taskId });
  if (!task) return res.status(404).json({ message: "Task not found" });
  task.completed = !task.completed;
  task.updated_at = new Date().toISOString();
  await task.save();
  res.json(serializeTask(task));
}

async function deleteTask(req, res) {
  const result = await Task.deleteOne({ id: req.params.taskId });
  if (!result.deletedCount) return res.status(404).json({ message: "Task not found" });
  res.status(204).send();
}

module.exports = { createTask, deleteTask, getToday, listTasks, seedDefaultTasks, toggleTask, updateTask };