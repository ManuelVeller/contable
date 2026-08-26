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

// Configuración flexible de CORS para desarrollo y despliegues en Coolify / Producción
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.CORS_ORIGIN === '*' || env.CORS_ORIGIN.split(',').includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true); // Permitir peticiones para evitar bloqueos inesperados en Coolify
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));

// RUTAS DE SALUD Y DE BIENVENIDA (Solución para comprobación de Coolify y navegación `/`)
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
      hours_audit: '/api/admin/hours-audit'
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.use('/api', apiLimiter);

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

let memoryStore = {
  profiles: [
    { id: 'u1', email: 'valeria.gomez@estudiocontable.com', full_name: 'Dra. Valeria Gómez', role: 'admin', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', notes: 'Socia Administradora. Supervisión Inspecciones AFIP.' },
    { id: 'u2', email: 'sofia.martinez@estudiocontable.com', full_name: 'Sofia Martínez', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', notes: 'Senior de Impuestos y Liquidaciones CITI.' },
    { id: 'u3', email: 'agustin.fernandez@estudiocontable.com', full_name: 'Agustín Fernández', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', notes: 'Junior de Carga de Comprobantes e IVA F.2002.' },
    { id: 'u4', email: 'camila.torres@estudiocontable.com', full_name: 'Camila Torres', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', notes: 'Analista de Ingresos Brutos Convenio Multilateral CM03.' },

    { id: 'u5', email: 'martin.peralta@estudiocontable.com', full_name: 'Lic. Martín Peralta', role: 'admin', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150', notes: 'Gerente de Recursos Humanos y CCT Complejos.' },
    { id: 'u6', email: 'lucia.rossi@estudiocontable.com', full_name: 'Lucía Rossi', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', notes: 'Senior de Sueldos CCT Comercio y UOCRA.' },
    { id: 'u7', email: 'nicolas.castro@estudiocontable.com', full_name: 'Nicolas Castro', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', notes: 'Analista Formulario 931 AFIP y Libro Sueldos Digital.' },
    { id: 'u8', email: 'mariana.lopez@estudiocontable.com', full_name: 'Mariana López', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', notes: 'Asistente de Novedades y Licencias de Personal.' },

    { id: 'u9', email: 'carlos.benitez@estudiocontable.com', full_name: 'Carlos Benítez', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', notes: 'Senior Contable especializado en Cierres de Balances Anuales.' },
    { id: 'u10', email: 'diego.morales@estudiocontable.com', full_name: 'Diego Morales', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150', notes: 'Auditor Externo de Balances e IGJ.' },
    { id: 'u11', email: 'paula.rivas@estudiocontable.com', full_name: 'Paula Rivas', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150', notes: 'Analista de Conciliaciones Bancarias y Arqueos.' },
    { id: 'u12', email: 'federico.silva@estudiocontable.com', full_name: 'Federico Silva', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', notes: 'Junior de Asientos de Cierre y Valorización de Stocks.' },
    { id: 'u13', email: 'elena.gutierrez@estudiocontable.com', full_name: 'Elena Gutiérrez', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', notes: 'Asistente de Rúbrica de Libros Contables.' }
  ],
  clients: [
    { id: 'c1', cuit: '30-71234567-8', business_name: 'TechCorp Argentina S.A.', tax_condition: 'Responsable Inscripto' },
    { id: 'c2', cuit: '30-68912345-4', business_name: 'Distribuidora del Sur SRL', tax_condition: 'Responsable Inscripto' },
    { id: 'c3', cuit: '20-34567890-9', business_name: 'Estudio Creativo Mono', tax_condition: 'Monotributo' }
  ],
  time_entries: [
    { id: 'e1', user_id: 'u9', entry_date: '2026-08-24', clock_in: '08:00', clock_out: '16:30', status: 'completed', total_worked_hours: 8.5 }
  ],
  time_logs: [],
  tasks: [],
  objectives: [
    {
      id: 'o1',
      title: 'Cierre y Auditoría de Balances Anuales TechCorp SA',
      start_date: '2026-08-24',
      due_date: '2026-08-31',
      target_time: 'Sprint: 24/08/2026 al 31/08/2026',
      comments: 'Revisar especialmente la valorización de bienes de cambio y amortizaciones.',
      user_id: 'u9',
      assigned_to_name: 'Carlos Benítez',
      status: 'en_proceso',
      area: 'contable',
      subtasks: [
        { id: 'st1', title: 'Conciliación de saldos bancarios y extractos', completed: true },
        { id: 'st2', title: 'Valorización de bienes de cambio e inventario', completed: true },
        { id: 'st3', title: 'Cálculo de depreciación y amortizaciones', completed: false },
        { id: 'st4', title: 'Confección de memoria y notas a los estados contables', completed: false }
      ]
    }
  ]
};

app.get('/api/profiles', (req, res) => {
  res.status(200).json({ success: true, profiles: memoryStore.profiles });
});

app.get('/api/clients', (req, res) => {
  res.status(200).json({ success: true, clients: memoryStore.clients });
});

app.post('/api/time/clock-range', clockLimiter, validate(clockRangeSchema), (req, res) => {
  const { user_id, date, clock_in, clock_out } = req.body;
  const entryDate = date || '2026-08-24';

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
      clock_in,
      clock_out,
      status: 'completed',
      total_worked_hours: totalHours
    };
    memoryStore.time_entries.push(entry);
  } else {
    entry.clock_in = clock_in;
    entry.clock_out = clock_out;
    entry.status = 'completed';
    entry.total_worked_hours = totalHours;
  }

  res.status(200).json({ success: true, entry, total_worked_hours: totalHours });
});

app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-24';
  const userId = req.query.user_id || 'u9';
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
    client_name,
    cuit
  };

  memoryStore.time_logs.push(newLog);
  res.status(201).json({ success: true, log: newLog });
});

app.delete('/api/time/tempo/:id', (req, res) => {
  const { id } = req.params;
  memoryStore.time_logs = memoryStore.time_logs.filter(l => l.id !== id);
  res.status(200).json({ success: true });
});

app.get('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const tasks = memoryStore.tasks.filter(t => t.area === area);
  res.status(200).json({ success: true, area, tasks });
});

app.post('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const { title, client, cuit, assigned_to_name, due_date, priority } = req.body;

  const newTask = {
    id: 't_' + Date.now(),
    title,
    area,
    client: client || 'TechCorp Argentina S.A.',
    cuit: cuit || '30-71234567-8',
    assigned_to_name: assigned_to_name || 'Carlos Benítez',
    due_date: due_date || '2026-08-30',
    status: 'pendiente',
    priority: priority || 'media'
  };

  memoryStore.tasks.push(newTask);
  res.status(201).json({ success: true, task: newTask });
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority, assigned_to_name } = req.body;

  const task = memoryStore.tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ success: false, error: 'Tarea no encontrada', code: 404 });

  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (assigned_to_name) task.assigned_to_name = assigned_to_name;

  res.status(200).json({ success: true, task });
});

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
  const targetProfile = memoryStore.profiles.find(p => p.id === user_id) || memoryStore.profiles[0];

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
  res.status(201).json({ success: true, objective: newObj });
});

app.patch('/api/objectives/:id', validate(updateObjectiveStatusSchema), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const obj = memoryStore.objectives.find(o => o.id === id);
  if (!obj) return res.status(404).json({ success: false, error: 'Objetivo no encontrado', code: 404 });

  obj.status = status;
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
  const userId = req.query.user_id || 'u9';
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
