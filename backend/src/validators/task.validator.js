const { z } = require('zod');

const createTask = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  }),
});

const updateTask = z.object({
  params: z.object({
    id: z.string().cuid('Invalid task ID'),
  }),
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  }),
});

const getTask = z.object({
  params: z.object({
    id: z.string().cuid('Invalid task ID'),
  }),
});

module.exports = {
  createTask,
  updateTask,
  getTask,
};
