const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const createTask = async (userId, data) => {
  return prisma.task.create({
    data: {
      ...data,
      userId,
    },
  });
};

const getTasks = async (user) => {
  // If admin, return all tasks. Otherwise, return only user's tasks.
  if (user.role === 'ADMIN') {
    return prisma.task.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  return prisma.task.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });
};

const getTaskById = async (taskId, user) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  // Check if task belongs to user (or if user is admin)
  if (task.userId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden');
  }

  return task;
};

const updateTask = async (taskId, updateData, user) => {
  await getTaskById(taskId, user); // Validates existence and ownership

  return prisma.task.update({
    where: { id: taskId },
    data: updateData,
  });
};

const deleteTask = async (taskId, user) => {
  await getTaskById(taskId, user); // Validates existence and ownership

  return prisma.task.delete({
    where: { id: taskId },
  });
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
