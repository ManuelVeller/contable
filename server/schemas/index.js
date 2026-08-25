const { z } = require('zod');

// Regex para validar horarios en formato HH:mm (24hs)
const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
// Regex para validar fechas YYYY-MM-DD
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------------
// 1. ESQUEMAS DE VALIDACIÓN MODULO FICHERO Y TIME TRACKING
// ---------------------------------------------------------------------
const clockRangeSchema = z.object({
  user_id: z.string().uuid('user_id debe ser un UUID válido').or(z.string().min(1)),
  date: z.string().regex(dateRegex, 'Formato de fecha inválido (debe ser YYYY-MM-DD)'),
  clock_in: z.string().regex(timeRegex, 'Formato de hora de ingreso inválido (debe ser HH:mm)'),
  clock_out: z.string().regex(timeRegex, 'Formato de hora de egreso inválido (debe ser HH:mm)').optional().nullable()
});

const timeLogSchema = z.object({
  user_id: z.string().min(1),
  date: z.string().regex(dateRegex, 'Fecha inválida'),
  start_time: z.string().regex(timeRegex, 'Hora de inicio inválida'),
  end_time: z.string().regex(timeRegex, 'Hora de fin inválida'),
  description: z.string().min(3, 'La descripción debe tener al menos 3 caracteres').max(500),
  area: z.enum(['impositiva', 'laboral', 'contable']),
  client_name: z.string().min(1),
  cuit: z.string().min(8)
});

// ---------------------------------------------------------------------
// 2. ESQUEMAS DE VALIDACIÓN KANBAN Y BACKLOG
// ---------------------------------------------------------------------
const createTaskSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres').max(200),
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

const reassignTaskSchema = z.object({
  assigned_to_name: z.string().min(1)
});

// ---------------------------------------------------------------------
// 3. ESQUEMAS DE VALIDACIÓN MODULO OBJETIVOS Y SPRINTS
// ---------------------------------------------------------------------
const createObjectiveSchema = z.object({
  title: z.string().min(3, 'La definición de la actividad debe tener al menos 3 caracteres').max(200),
  start_date: z.string().regex(dateRegex, 'Fecha de inicio inválida').default('2026-08-24'),
  due_date: z.string().regex(dateRegex, 'Fecha de cierre inválida'),
  comments: z.string().max(500).optional(),
  user_id: z.string().min(1, 'El colaborador asignado es requerido'),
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
  reassignTaskSchema,
  createObjectiveSchema,
  updateObjectiveStatusSchema,
  updateSubtaskStatusSchema
};
