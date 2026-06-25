import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { asyncHandler } from '../asyncHandler';
import { requireAuth, type AuthRequest } from '../middleware/auth';

export const tasksRouter = Router();

// Every task route requires a valid token.
tasksRouter.use(requireAuth);

const createSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  // ISO-8601 datetime string; Prisma accepts it directly for a DateTime column.
  dueDate: z.string().datetime({ message: 'Invalid due date' }).optional(),
});

const updateSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(200).optional(),
    // nullable so the client can explicitly clear a description.
    description: z.string().trim().max(2000).nullable().optional(),
    completed: z.boolean().optional(),
    // nullable so the client can clear a due date.
    dueDate: z.string().datetime({ message: 'Invalid due date' }).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

// GET /api/tasks — list the current user's tasks, newest first.
tasksRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ tasks });
  }),
);

// POST /api/tasks — create a task owned by the current user.
tasksRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const task = await prisma.task.create({
      data: { ...parsed.data, userId: userId! },
    });
    return res.status(201).json({ task });
  }),
);

// GET /api/tasks/:id — read one task (only if it belongs to the user).
tasksRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({ task });
  }),
);

// PATCH /api/tasks/:id — update fields on the user's own task.
tasksRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    // Confirm ownership before mutating — findFirst scopes by userId,
    // so another user's id returns 404 rather than letting them edit it.
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = await prisma.task.update({
      where: { id: existing.id },
      data: parsed.data,
    });
    return res.json({ task });
  }),
);

// DELETE /api/tasks/:id — delete the user's own task.
tasksRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await prisma.task.delete({ where: { id: existing.id } });
    return res.status(204).send();
  }),
);
