const catchAsync = require('../utils/catchAsync');
const taskService = require('../services/task.service');

const createTask = catchAsync(async (req, res) => {
  const task = await taskService.createTask(req.user.id, req.body);
  res.status(201).json(task);
});

const getTasks = catchAsync(async (req, res) => {
  const tasks = await taskService.getTasks(req.user);
  res.json(tasks);
});

const getTask = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  res.json(task);
});

const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  res.json(task);
});

const deleteTask = catchAsync(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user);
  res.status(204).send();
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
};
