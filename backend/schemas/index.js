const { z } = require('zod');

const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const clockRangeSchema = z.object({
  user_id: z.string().min(1),
  date: z.string().regex(dateRegex, 'Formato de fecha inválido (debe ser YYYY-MM-DD)'),
  clock_in: z.string().regex(timeRegex, 'Formato de hora de ingreso inválido (debe ser HH:mm)'),
  clock_out: z.string().regex(timeRegex, 'Formato de hora de egreso inválido (debe ser HH:mm)').optional().nullable(),
  clock_in_logged_at: z.string().optional().nullable(),
  clock_out_logged_at: z.string().optional().nullable()
});

const timeLogSchema = z.object({
  user_id: z.string().min(1),
  date: z.string().regex(dateRegex, 'Fecha inválida'),
  start_time: z.string().regex(timeRegex, 'Hora de inicio inválida'),
  end_time: z.string().regex(timeRegex, 'Hora de fin inválida'),
  description: z.string().min(3).max(500),
  area: z.enum(['impositiva', 'laboral', 'contable']),
  client_name: z.string().min(1),
  cuit: z.string().min(8)
});

const createTaskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  area_id: z.enum(['impositiva', 'laboral', 'contable']),
  client_id: z.string().min(1),
  assigned_to: z.string().optional().nullable(),
  priority: z.enum(['baja', 'media', 'alta', 'urgente']).default('media'),
  fiscal_due_date: z.string().regex(dateRegex, 'Fecha de vencimiento fiscal inválida')
});

const updateTaskStatusSchema = z.object({
  status: z.enum(['backlog', 'pendiente', 'en_proceso', 'completado'])
});

const createObjectiveSchema = z.object({
  title: z.string().min(3).max(200),
  start_date: z.string().regex(dateRegex).default('2026-08-24'),
  due_date: z.string().regex(dateRegex),
  comments: z.string().max(500).optional(),
  user_id: z.string().min(1),
  area: z.enum(['impositiva', 'laboral', 'contable']),
  subtasks: z.array(z.object({
    id: z.string().optional(),
    title: z.string().min(1),
    completed: z.boolean().default(false)
  })).optional()
});

const updateObjectiveStatusSchema = z.object({
  status: z.enum(['pendiente', 'en_proceso', 'completado'])
});

const updateSubtaskStatusSchema = z.object({
  completed: z.boolean()
});

module.exports = {
  clockRangeSchema,
  timeLogSchema,
  createTaskSchema,
  updateTaskStatusSchema,
  createObjectiveSchema,
  updateObjectiveStatusSchema,
  updateSubtaskStatusSchema
};
