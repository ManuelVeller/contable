const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const { validateEnv } = require('./env');
const validate = require('./middlewares/validate');
const errorHandler = require('./middlewares/errorHandler');
const { apiLimiter, clockLimiter } = require('./middlewares/security');
const {
  clockRangeSchema,
  timeLogSchema,
  createTaskSchema,
  updateTaskStatusSchema,
  createObjectiveSchema,
  updateObjectiveStatusSchema,
  updateSubtaskStatusSchema
} = require('./schemas');

const env = validateEnv();
const app = express();
const PORT = process.env.PORT || env.PORT || 3001;

app.use(cors({
  origin: (origin, callback) => {
    callback(null, true);
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 API Backend de Estudio Contable operativa',
    environment: env.NODE_ENV,
    endpoints: {
      health: '/health',
      profiles: '/api/profiles',
      clients: '/api/clients',
      objectives: '/api/objectives',
      hours_audit: '/api/admin/hours-audit',
      notifications: '/api/notifications'
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.use('/api', apiLimiter);

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

const AVATAR_PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/><path d='M20 8v2'/><path d='M21 9h-2'/></svg>";

// STORE OPERATIVO ANONIMIZADO: Mails "perfilX@mail.com" y Nombres "Perfil 1" a "Perfil 13"
let memoryStore = {
  profiles: [
    // IMPOSITIVA (4 personas)
    { id: 'u1', email: 'perfil1@mail.com', full_name: 'Perfil 1', role: 'admin', default_area: 'impositiva', avatar_url: AVATAR_PLACEHOLDER, notes: 'Supervisión de inspecciones y DDJJ.' },
    { id: 'u2', email: 'perfil2@mail.com', full_name: 'Perfil 2', role: 'usuario', default_area: 'impositiva', avatar_url: AVATAR_PLACEHOLDER, notes: 'Liquidación de IVA y Convenio Multilateral.' },
    { id: 'u3', email: 'perfil3@mail.com', full_name: 'Perfil 3', role: 'usuario', default_area: 'impositiva', avatar_url: AVATAR_PLACEHOLDER, notes: 'Carga de comprobantes e Ingresos Brutos.' },
    { id: 'u4', email: 'perfil4@mail.com', full_name: 'Perfil 4', role: 'usuario', default_area: 'impositiva', avatar_url: AVATAR_PLACEHOLDER, notes: 'Regímenes de retención y percepción.' },

    // LABORAL (4 personas)
    { id: 'u5', email: 'perfil5@mail.com', full_name: 'Perfil 5', role: 'admin', default_area: 'laboral', avatar_url: AVATAR_PLACEHOLDER, notes: 'Gerencia de RRHH y CCT complejos.' },
    { id: 'u6', email: 'perfil6@mail.com', full_name: 'Perfil 6', role: 'usuario', default_area: 'laboral', avatar_url: AVATAR_PLACEHOLDER, notes: 'Liquidación CCT Comercio y UOCRA.' },
    { id: 'u7', email: 'perfil7@mail.com', full_name: 'Perfil 7', role: 'usuario', default_area: 'laboral', avatar_url: AVATAR_PLACEHOLDER, notes: 'Formulario 931 AFIP y Libro Sueldos Digital.' },
    { id: 'u8', email: 'perfil8@mail.com', full_name: 'Perfil 8', role: 'usuario', default_area: 'laboral', avatar_url: AVATAR_PLACEHOLDER, notes: 'Novedades y licencias de personal.' },

    // CONTABLE (5 personas)
    { id: 'u9', email: 'perfil9@mail.com', full_name: 'Perfil 9', role: 'usuario', default_area: 'contable', avatar_url: AVATAR_PLACEHOLDER, notes: 'Cierre y auditoría de Balances Anuales.' },
    { id: 'u10', email: 'perfil10@mail.com', full_name: 'Perfil 10', role: 'usuario', default_area: 'contable', avatar_url: AVATAR_PLACEHOLDER, notes: 'Auditoría externa y trámites IGJ.' },
    { id: 'u11', email: 'perfil11@mail.com', full_name: 'Perfil 11', role: 'usuario', default_area: 'contable', avatar_url: AVATAR_PLACEHOLDER, notes: 'Conciliaciones bancarias y arqueos.' },
    { id: 'u12', email: 'perfil12@mail.com', full_name: 'Perfil 12', role: 'usuario', default_area: 'contable', avatar_url: AVATAR_PLACEHOLDER, notes: 'Asientos de cierre y amortizaciones.' },
    { id: 'u13', email: 'perfil13@mail.com', full_name: 'Perfil 13', role: 'usuario', default_area: 'contable', avatar_url: AVATAR_PLACEHOLDER, notes: 'Rúbrica de libros contables.' }
  ],
  clients: [
    { id: 'c1', cuit: '30-71234567-8', business_name: 'TechCorp Argentina S.A.', tax_condition: 'Responsable Inscripto' },
    { id: 'c2', cuit: '30-68912345-4', business_name: 'Distribuidora del Sur SRL', tax_condition: 'Responsable Inscripto' },
    { id: 'c3', cuit: '20-34567890-9', business_name: 'Estudio Creativo Mono', tax_condition: 'Monotributo' }
  ],
  time_entries: [
    { id: 'e1', user_id: 'u1', entry_date: '2026-08-24', clock_in: '08:00', clock_out: '16:30', status: 'completed', total_worked_hours: 8.5 }
  ],
  time_logs: [],
  tasks: [
    { id: 't1', title: 'Carga Comprobantes IVA F.2002', area: 'impositiva', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Perfil 2', due_date: '2026-08-30', status: 'pendiente', priority: 'media' },
    { id: 't2', title: 'Liquidación Sueldos CCT Comercio', area: 'laboral', client: 'Distribuidora del Sur SRL', cuit: '30-68912345-4', assigned_to_name: 'Perfil 2', due_date: '2026-08-28', status: 'en_proceso', priority: 'alta' }
  ],
  objectives: [
    {
      id: 'o1',
      title: 'Cierre y Auditoría de Balances Anuales TechCorp SA',
      start_date: '2026-08-24',
      due_date: '2026-08-31',
      target_time: 'Sprint: 24/08/2026 al 31/08/2026',
      comments: 'Revisar valorización de bienes de cambio.',
      user_id: 'u2',
      assigned_to_name: 'Perfil 2',
      status: 'en_proceso',
      area: 'impositiva',
      subtasks: [
        { id: 'st1', title: 'Conciliación de saldos bancarios y extractos', completed: true },
        { id: 'st2', title: 'Valorización de bienes de cambio e inventario', completed: true },
        { id: 'st3', title: 'Cálculo de depreciación y amortizaciones', completed: false }
      ]
    }
  ],
  shifts: [
    { id: 's1', user_id: 'u1', shift_date: '2026-08-24', shift_type: 'trabajo', start_time: '08:00', end_time: '16:30' },
    { id: 's2', user_id: 'u1', shift_date: '2026-08-25', shift_type: 'trabajo', start_time: '08:00', end_time: '16:30' },
    { id: 's3', user_id: 'u1', shift_date: '2026-08-30', shift_type: 'franco', start_time: '-', end_time: '-' }
  ],
  notifications: [
    { id: 'n1', user_id: 'u2', title: 'Nueva Tarea Asignada', message: 'Se te asignó la tarea "Carga Comprobantes IVA F.2002" en el área IMPOSITIVA.', time: 'Hace 10 min', read: false, type: 'task' },
    { id: 'n2', user_id: 'u1', title: 'Actualización de Objetivo', message: 'El objetivo "Cierre y Auditoría de Balances" pasó a En Proceso.', time: 'Hace 30 min', read: false, type: 'objective' },
    { id: 'n3', user_id: 'u1', title: 'Turno Programado', message: 'Se asignó jornada de trabajo para el 24/08/2026 (08:00 a 16:30).', time: 'Hace 2 horas', read: true, type: 'calendar' }
  ]
};

// RUTAS API
app.get('/api/profiles', (req, res) => {
  res.status(200).json({ success: true, profiles: memoryStore.profiles });
});

app.get('/api/clients', (req, res) => {
  res.status(200).json({ success: true, clients: memoryStore.clients });
});

// NOTIFICACIONES
app.get('/api/notifications', (req, res) => {
  const { user_id } = req.query;
  const userNotifs = user_id
    ? memoryStore.notifications.filter(n => n.user_id === user_id || !n.user_id)
    : memoryStore.notifications;

  res.status(200).json({ success: true, notifications: userNotifs });
});

app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body;
  if (id) {
    const notif = memoryStore.notifications.find(n => n.id === id);
    if (notif) notif.read = true;
  } else {
    memoryStore.notifications.forEach(n => n.read = true);
  }
  res.status(200).json({ success: true });
});

// TURNOS Y CALENDARIO
app.get('/api/calendar/user-shifts', (req, res) => {
  const userId = req.query.user_id || 'u1';
  const userShifts = memoryStore.shifts.filter(s => s.user_id === userId);
  const userEntries = memoryStore.time_entries.filter(e => e.user_id === userId);

  res.status(200).json({ success: true, user_id: userId, shifts: userShifts, entries: userEntries });
});

app.post('/api/calendar/shifts', (req, res) => {
  const { user_id, shift_date, shift_type, start_time, end_time } = req.body;

  let existing = memoryStore.shifts.find(s => s.user_id === user_id && s.shift_date === shift_date);
  if (!existing) {
    existing = {
      id: 's_' + Date.now(),
      user_id,
      shift_date,
      shift_type: shift_type || 'trabajo',
      start_time: start_time || '08:00',
      end_time: end_time || '16:30'
    };
    memoryStore.shifts.push(existing);
  } else {
    existing.shift_type = shift_type;
    existing.start_time = start_time || '08:00';
    existing.end_time = end_time || '16:30';
  }

  memoryStore.notifications.unshift({
    id: 'n_' + Date.now(),
    user_id,
    title: 'Modificación de Turno / Franco',
    message: `Se asignó tipo ${shift_type.toUpperCase()} para el día ${shift_date.split('-').reverse().join('/')}.`,
    time: 'Ahora',
    read: false,
    type: 'calendar'
  });

  res.status(200).json({ success: true, shift: existing });
});

// FICHERO Y TIME TRACKING
app.post('/api/time/clock-range', clockLimiter, validate(clockRangeSchema), (req, res) => {
  const { user_id, date, clock_in, clock_out, clock_in_logged_at, clock_out_logged_at } = req.body;
  const entryDate = date || '2026-08-24';

  const nowTime = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) + ' hs';

  let totalHours = 0;
  if (clock_in && clock_out) {
    const [inH, inM] = clock_in.split(':').map(Number);
    const [outH, outM] = clock_out.split(':').map(Number);
    const totalMinutes = (outH * 60 + (outM || 0)) - (inH * 60 + (inM || 0));
    totalHours = Math.max(0, Math.round((totalMinutes / 60) * 10) / 10);
  }

  let entry = memoryStore.time_entries.find(e => e.user_id === user_id && e.entry_date === entryDate);
  if (!entry) {
    entry = {
      id: 'e_' + Date.now(),
      user_id,
      entry_date: entryDate,
      clock_in: clock_in || null,
      clock_out: clock_out || null,
      clock_in_logged_at: clock_in_logged_at || (clock_in ? nowTime : null),
      clock_out_logged_at: clock_out_logged_at || (clock_out ? nowTime : null),
      status: clock_out ? 'completed' : 'in_progress',
      total_worked_hours: totalHours
    };
    memoryStore.time_entries.push(entry);
  } else {
    if (clock_in) {
      entry.clock_in = clock_in;
      if (!entry.clock_in_logged_at || clock_in_logged_at) {
        entry.clock_in_logged_at = clock_in_logged_at || nowTime;
      }
    }
    if (clock_out) {
      entry.clock_out = clock_out;
      entry.clock_out_logged_at = clock_out_logged_at || nowTime;
      entry.status = 'completed';
    } else {
      entry.status = 'in_progress';
    }
    entry.total_worked_hours = totalHours;
  }

  res.status(200).json({ success: true, entry, total_worked_hours: totalHours });
});

app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-24';
  const userId = req.query.user_id || 'u1';
  const logs = memoryStore.time_logs.filter(l => l.user_id === userId && l.log_date === date);

  res.status(200).json({ success: true, date, user_id: userId, logs });
});

app.post('/api/time/tempo', validate(timeLogSchema), (req, res) => {
  const { user_id, date, start_time, end_time, description, area, client_name, cuit } = req.body;

  const newLog = {
    id: 'tl_' + Date.now(),
    user_id,
    log_date: date,
    start_time,
    end_time,
    description,
    area,
    client_name: client_name || 'Cliente Libre',
    cuit: cuit || '30-00000000-0'
  };

  memoryStore.time_logs.push(newLog);
  res.status(201).json({ success: true, log: newLog });
});

app.delete('/api/time/tempo/:id', (req, res) => {
  const { id } = req.params;
  memoryStore.time_logs = memoryStore.time_logs.filter(l => l.id !== id);
  res.status(200).json({ success: true });
});

// KANBAN & BACKLOG
app.get('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const tasks = memoryStore.tasks.filter(t => t.area === area);
  res.status(200).json({ success: true, area, tasks });
});

// CREACIÓN DE TAREAS Y DESPACHO DE NOTIFICACIONES DIRIGIDAS
app.post('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const { title, client, cuit, assigned_to_name, due_date, priority } = req.body;

  const newTask = {
    id: 't_' + Date.now(),
    title,
    area,
    client: client || 'Cliente Libre',
    cuit: cuit || '30-00000000-0',
    assigned_to_name: assigned_to_name || 'Perfil 2',
    due_date: due_date || '2026-08-30',
    status: 'pendiente',
    priority: priority || 'media'
  };

  memoryStore.tasks.push(newTask);

  // Buscar perfil asignado para entregar la notificación a su casilla (user_id)
  const targetProfile = memoryStore.profiles.find(
    p => p.full_name === newTask.assigned_to_name || p.id === newTask.assigned_to_name
  ) || memoryStore.profiles.find(p => p.id === 'u2') || memoryStore.profiles[1];

  // 1. Notificación al Perfil Asignado (Perfil 2)
  memoryStore.notifications.unshift({
    id: 'n_' + Date.now() + '_user',
    user_id: targetProfile.id,
    title: 'Nueva Tarea Asignada',
    message: `Se te asignó la tarea "${title}" en el sector ${area.toUpperCase()}.`,
    time: 'Ahora',
    read: false,
    type: 'task'
  });

  // 2. Notificación al Admin (Perfil 1) sobre creación de tarea si no es él mismo
  if (targetProfile.id !== 'u1') {
    memoryStore.notifications.unshift({
      id: 'n_' + Date.now() + '_admin',
      user_id: 'u1',
      title: 'Tarea Creada y Asignada',
      message: `Se creó la tarea "${title}" asignada a ${targetProfile.full_name} en el área ${area.toUpperCase()}.`,
      time: 'Ahora',
      read: false,
      type: 'task'
    });
  }

  res.status(201).json({ success: true, task: newTask });
});

// ACTUALIZACIÓN DE ESTADO DE TAREAS KANBAN (NOTIFICA A ADMINS)
app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority, assigned_to_name } = req.body;

  const task = memoryStore.tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ success: false, error: 'Tarea no encontrada', code: 404 });

  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (assigned_to_name) task.assigned_to_name = assigned_to_name;

  // Notificar a todos los perfiles administradores (Perfil 1, Perfil 5) sobre el cambio de estado
  const adminProfiles = memoryStore.profiles.filter(p => p.role === 'admin');
  adminProfiles.forEach(admin => {
    memoryStore.notifications.unshift({
      id: 'n_' + Date.now() + '_' + admin.id,
      user_id: admin.id,
      title: 'Cambio de Estado en Kanban',
      message: `La tarea "${task.title}" cambió su estado a ${status.toUpperCase()}.`,
      time: 'Ahora',
      read: false,
      type: 'task'
    });
  });

  res.status(200).json({ success: true, task });
});

// OBJETIVOS & SPRINTS
app.get('/api/objectives', (req, res) => {
  const { user_id, area } = req.query;
  let objectivesList = memoryStore.objectives;

  if (user_id) {
    objectivesList = objectivesList.filter(o => o.user_id === user_id);
  }

  if (area && area !== 'todas') {
    objectivesList = objectivesList.filter(o => o.area === area);
  }

  const progressPerEmployee = memoryStore.profiles.map(profile => {
    const userObjs = memoryStore.objectives.filter(o => o.user_id === profile.id);
    const completedObjs = userObjs.filter(o => o.status === 'completado');
    const inProgressObjs = userObjs.filter(o => o.status === 'en_proceso');
    const pendingObjs = userObjs.filter(o => o.status === 'pendiente');

    const totalCount = userObjs.length;
    const completedCount = completedObjs.length;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      profile,
      total_count: totalCount,
      completed_count: completedCount,
      in_progress_count: inProgressObjs.length,
      pending_count: pendingObjs.length,
      percentage,
      completed_objectives: completedObjs,
      in_progress_objectives: inProgressObjs,
      pending_objectives: pendingObjs,
      all_objectives: userObjs
    };
  });

  res.status(200).json({ success: true, objectives: objectivesList, progress_per_employee: progressPerEmployee });
});

app.post('/api/objectives', validate(createObjectiveSchema), (req, res) => {
  const { title, start_date, due_date, comments, user_id, area, subtasks = [] } = req.body;
  const targetProfile = memoryStore.profiles.find(p => p.id === user_id) || memoryStore.profiles[1];

  const formattedStartDate = start_date || '2026-08-24';
  const formattedDueDate = due_date || '2026-08-31';
  const targetTimeStr = `Sprint: ${formattedStartDate.split('-').reverse().join('/')} al ${formattedDueDate.split('-').reverse().join('/')}`;

  const initialSubtasks = subtasks.length > 0 ? subtasks : [
    { id: 'st_' + Date.now() + '_1', title: 'Paso 1: Revisión y preparación de antecedentes', completed: false },
    { id: 'st_' + Date.now() + '_2', title: 'Paso 2: Ejecución de la tarea y validación', completed: false }
  ];

  const newObj = {
    id: 'o_' + Date.now(),
    title,
    start_date: formattedStartDate,
    due_date: formattedDueDate,
    target_time: targetTimeStr,
    comments: comments || 'Sin comentarios del Administrador.',
    user_id: targetProfile.id,
    assigned_to_name: targetProfile.full_name,
    status: 'pendiente',
    area,
    subtasks: initialSubtasks
  };

  memoryStore.objectives.push(newObj);

  memoryStore.notifications.unshift({
    id: 'n_' + Date.now(),
    user_id: targetProfile.id,
    title: 'Nuevo Objetivo Asignado',
    message: `Se te asignó el objetivo "${title}" para el plazo ${formattedStartDate} al ${formattedDueDate}.`,
    time: 'Ahora',
    read: false,
    type: 'objective'
  });

  res.status(201).json({ success: true, objective: newObj });
});

app.patch('/api/objectives/:id', validate(updateObjectiveStatusSchema), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const obj = memoryStore.objectives.find(o => o.id === id);
  if (!obj) return res.status(404).json({ success: false, error: 'Objetivo no encontrado', code: 404 });

  obj.status = status;

  memoryStore.notifications.unshift({
    id: 'n_' + Date.now(),
    user_id: obj.user_id,
    title: 'Cambio Estado de Objetivo',
    message: `El objetivo "${obj.title}" cambió su estado a ${status.toUpperCase()}.`,
    time: 'Ahora',
    read: false,
    type: 'objective'
  });

  res.status(200).json({ success: true, objective: obj });
});

app.patch('/api/objectives/:id/subtasks/:subtaskId', validate(updateSubtaskStatusSchema), (req, res) => {
  const { id, subtaskId } = req.params;
  const { completed } = req.body;

  const obj = memoryStore.objectives.find(o => o.id === id);
  if (!obj) return res.status(404).json({ success: false, error: 'Objetivo no encontrado', code: 404 });

  const st = obj.subtasks.find(s => s.id === subtaskId);
  if (st) {
    st.completed = completed;
    const allCompleted = obj.subtasks.every(s => s.completed);
    if (allCompleted) {
      obj.status = 'completado';
    } else if (obj.subtasks.some(s => s.completed)) {
      obj.status = 'en_proceso';
    }
  }

  res.status(200).json({ success: true, objective: obj });
});

// RESUMEN MENSUAL JULIO 2026 (01/07/2026 A 31/07/2026) INVENTADO DE PERFIL 2
app.get('/api/admin/monthly-summary', (req, res) => {
  const userId = req.query.user_id || 'u2';

  const profile = {
    id: 'u2',
    email: 'perfil2@mail.com',
    full_name: 'Perfil 2',
    role: 'usuario',
    default_area: 'impositiva',
    notes: 'Liquidación de IVA, Sueldos y Convenio Multilateral.'
  };

  const sampleActivities = [
    `08:30 - 12:30 hs: Procesamiento de comprobantes de compras y retenciones CITI | 13:30 - 16:30 hs: Carga de libro IVA Digital y conciliación de alícuotas`,
    `08:30 - 12:00 hs: Liquidación quincenal CCT Comercio 130/75 | 13:00 - 16:30 hs: Presentación de Formulario 931 AFIP y emisión de VEPs`,
    `08:30 - 13:00 hs: Confección de Borrador DDJJ IVA F.2002 | 14:00 - 16:30 hs: Cálculo e ingreso de anticipos de Impuesto a las Ganancias`,
    `08:30 - 12:30 hs: Liquidación Convenio Multilateral Formulario CM03 | 13:30 - 16:30 hs: Conciliación de cuentas corrientes e IIBB`,
    `08:30 - 12:00 hs: Auditoría de rubros laborales | 13:00 - 16:30 hs: Carga de novedades en Libro Sueldos Digital AFIP`,
    `08:30 - 13:00 hs: Conciliación bancaria mensual y arqueos | 14:00 - 16:30 hs: Asientos de cierre de mes e informe final`
  ];

  const julyDays = [];
  let workDayCounter = 0;

  for (let d = 1; d <= 31; d++) {
    const formattedDay = d < 10 ? `0${d}` : `${d}`;
    const dateStr = `2026-07-${formattedDay}`;
    const dayOfWeek = new Date(2026, 6, d).getDay(); // 0=Dom, 6=Sáb
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (!isWeekend) {
      workDayCounter++;
    }

    const activityText = isWeekend
      ? 'Día Franco / Descanso Semanal Programado'
      : sampleActivities[(workDayCounter - 1) % sampleActivities.length];

    julyDays.push({
      day_number: d,
      date_formatted: `${formattedDay}/07/2026`,
      date_str: dateStr,
      is_weekend: isWeekend,
      fichador_ingreso: isWeekend ? '-' : '08:30 hs',
      fichador_egreso: isWeekend ? '-' : '16:30 hs',
      worked_hours: isWeekend ? 0.0 : 8.0,
      client: isWeekend ? 'Día Franco / Descanso' : (d % 2 === 0 ? 'TechCorp Argentina S.A.' : 'Distribuidora del Sur SRL'),
      actividades_jornada: activityText
    });
  }

  const julyObjectives = [
    {
      id: 'j1',
      title: '1. Liquidación Mensual Impuesto a las Ganancias e IVA F.2002 (Julio 2026)',
      period: '01/07/2026 a 15/07/2026',
      completion_percentage: 100,
      status: 'completado',
      subtasks_completed: 4,
      subtasks_total: 4,
      detail: 'Carga de retenciones CITI, cálculo de VEP y presentación formal en AFIP con 100% de efectividad.'
    },
    {
      id: 'j2',
      title: '2. Procesamiento Libro Sueldos Digital y F.931 CCT Comercio',
      period: '10/07/2026 a 22/07/2026',
      completion_percentage: 100,
      status: 'completado',
      subtasks_completed: 3,
      subtasks_total: 3,
      detail: 'Verificación de novedades, liquidación quincenal e ingreso de cargas sociales sin inconsistencias.'
    },
    {
      id: 'j3',
      title: '3. Auditoría e Ingresos Brutos Convenio Multilateral CM03',
      period: '15/07/2026 a 31/07/2026',
      completion_percentage: 100,
      status: 'completado',
      subtasks_completed: 4,
      subtasks_total: 4,
      detail: 'Declaración jurada mensual CM03, atribución de ingresos por jurisdicción y coeficientes unificados aprobados.'
    }
  ];

  res.status(200).json({
    success: true,
    profile,
    period: '01/07/2026 a 31/07/2026',
    total_worked_hours: 184.0,
    target_worked_hours: 160.0,
    completion_percentage: 100,
    objectives_count: 3,
    objectives_completed_count: 3,
    objectives: julyObjectives,
    daily_records: julyDays
  });
});

app.get('/api/admin/hours-audit', (req, res) => {
  const month = req.query.month || '2026-08';
  const date = req.query.date || '2026-08-24';

  const auditData = memoryStore.profiles.map(profile => {
    const userEntries = memoryStore.time_entries.filter(
      e => e.user_id === profile.id && e.entry_date.startsWith(month)
    );
    const totalMonthHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
    const todayEntry = memoryStore.time_entries.find(e => e.user_id === profile.id && e.entry_date === date);

    return {
      profile,
      today_clock_in: todayEntry ? todayEntry.clock_in : '-',
      today_clock_out: todayEntry ? todayEntry.clock_out : '-',
      today_hours: todayEntry ? todayEntry.total_worked_hours : 0,
      month_hours: totalMonthHours,
      target_month_hours: 160,
      month_percentage: Math.min(100, Math.round((totalMonthHours / 160) * 100))
    };
  });

  res.status(200).json({ success: true, audit: auditData });
});

app.get('/api/dashboard/stats', (req, res) => {
  const userId = req.query.user_id || 'u1';
  const month = req.query.month || '2026-08';

  const userEntries = memoryStore.time_entries.filter(
    e => e.user_id === userId && e.entry_date.startsWith(month)
  );

  const totalWorkedHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
  const todayEntry = memoryStore.time_entries.find(e => e.user_id === userId && e.entry_date === '2026-08-24');

  res.status(200).json({
    success: true,
    user_id: userId,
    month,
    total_worked_hours: Math.round(totalWorkedHours * 10) / 10,
    target_monthly_hours: 160,
    percentage_completed: Math.round((totalWorkedHours / 160) * 100),
    completed_days_count: userEntries.length,
    today_entry: todayEntry || null
  });
});

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend Contable escuchando en 0.0.0.0:${PORT} (${env.NODE_ENV})`);
});
