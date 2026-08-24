const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || 'https://example.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'dummy_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// =====================================================================
// STORE IN-MEMORY: 13 EMPLEADOS Y MÓDULO DE OBJETIVOS
// =====================================================================
let memoryStore = {
  profiles: [
    { id: 'u1', email: 'valeria.gomez@estudiocontable.com', full_name: 'Dra. Valeria Gómez', role: 'admin', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', notes: 'Socia Administradora. Supervisión de Inspecciones AFIP.' },
    { id: 'u2', email: 'sofia.martinez@estudiocontable.com', full_name: 'Sofia Martínez', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', notes: 'Senior de Impuestos y Liquidaciones CITI.' },
    { id: 'u3', email: 'agustin.fernandez@estudiocontable.com', full_name: 'Agustín Fernández', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', notes: 'Junior de Carga de Comprobantes e IVA F.2002.' },
    { id: 'u4', email: 'camila.torres@estudiocontable.com', full_name: 'Camila Torres', role: 'usuario', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', notes: 'Analista de Ingresos Brutos Convenio Multilateral CM03.' },
    { id: 'u5', email: 'martin.peralta@estudiocontable.com', full_name: 'Lic. Martín Peralta', role: 'admin', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150', notes: 'Gerente de Recursos Humanos.' },
    { id: 'u6', email: 'lucia.rossi@estudiocontable.com', full_name: 'Lucía Rossi', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', notes: 'Senior de Sueldos CCT Comercio.' },
    { id: 'u7', email: 'nicolas.castro@estudiocontable.com', full_name: 'Nicolas Castro', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', notes: 'Analista F.931 AFIP.' },
    { id: 'u8', email: 'mariana.lopez@estudiocontable.com', full_name: 'Mariana López', role: 'usuario', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', notes: 'Asistente Sanidad.' },
    { id: 'u9', email: 'carlos.benitez@estudiocontable.com', full_name: 'Carlos Benítez', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', notes: 'Senior Contable Balances.' },
    { id: 'u10', email: 'diego.morales@estudiocontable.com', full_name: 'Diego Morales', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150', notes: 'Auditor de Balances.' },
    { id: 'u11', email: 'paula.rivas@estudiocontable.com', full_name: 'Paula Rivas', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150', notes: 'Analista Arqueos.' },
    { id: 'u12', email: 'federico.silva@estudiocontable.com', full_name: 'Federico Silva', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', notes: 'Junior Asientos.' },
    { id: 'u13', email: 'elena.gutierrez@estudiocontable.com', full_name: 'Elena Gutiérrez', role: 'usuario', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', notes: 'Asistente Rúbrica Libros.' }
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
  work_shifts: [
    { id: 's1', user_id: 'u9', shift_date: '2026-08-24', shift_type: 'trabajo', start_time: '08:00', end_time: '17:00', assigned_area: 'contable', notes: 'Jornada Habitual' },
    { id: 's2', user_id: 'u9', shift_date: '2026-08-27', shift_type: 'franco', start_time: '-', end_time: '-', assigned_area: 'general', notes: 'Día Franco Semanal' }
  ],
  tasks: [],
  // OBJETIVOS ASIGNADOS (ADMIN -> USUARIO)
  objectives: [
    {
      id: 'o1',
      title: 'Cierre y Auditoría de Balances Anuales TechCorp SA',
      target_time: '12 horas estipuladas / Límite 30/08',
      comments: 'Revisar especialmente la valorización de bienes de cambio y amortizaciones.',
      user_id: 'u9',
      assigned_to_name: 'Carlos Benítez',
      status: 'completado',
      area: 'contable'
    },
    {
      id: 'o2',
      title: 'Presentación Formulario 931 AFIP Distribuidora del Sur',
      target_time: '6 horas estipuladas / Límite 26/08',
      comments: 'Incluir las nuevas paritarias CCT Comercio con aumentos no remunerativos.',
      user_id: 'u9',
      assigned_to_name: 'Carlos Benítez',
      status: 'en_proceso',
      area: 'laboral'
    },
    {
      id: 'o3',
      title: 'Recalculación de Anticipos Impuesto a las Ganancias',
      target_time: '4 horas estipuladas / Límite 28/08',
      comments: 'Verificar saldos a favor de periodos anteriores en Cuentas Tributarias.',
      user_id: 'u9',
      assigned_to_name: 'Carlos Benítez',
      status: 'pendiente',
      area: 'impositiva'
    },
    {
      id: 'o4',
      title: 'Dictamen e Inscripción de Libros IGJ',
      target_time: '8 horas estipuladas / Límite 02/09',
      comments: 'Preparar minuta con la nómina de autoridades vigentes.',
      user_id: 'u2',
      assigned_to_name: 'Sofia Martínez',
      status: 'completado',
      area: 'impositiva'
    }
  ]
};

// =====================================================================
// RUTAS Y ENDPOINTS API
// =====================================================================

app.get('/api/profiles', (req, res) => {
  res.json({ profiles: memoryStore.profiles });
});

app.get('/api/clients', (req, res) => {
  res.json({ clients: memoryStore.clients });
});

// Resumen de Objetivos y Línea de Progreso por Persona
app.get('/api/objectives', (req, res) => {
  const userId = req.query.user_id;
  let objectivesList = memoryStore.objectives;

  if (userId) {
    objectivesList = memoryStore.objectives.filter(o => o.user_id === userId);
  }

  // Calcular la línea de progreso por cada empleado de los 13
  const progressPerEmployee = memoryStore.profiles.map(profile => {
    const userObjs = memoryStore.objectives.filter(o => o.user_id === profile.id);
    const completedCount = userObjs.filter(o => o.status === 'completado').length;
    const totalCount = userObjs.length;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      profile,
      total_count: totalCount,
      completed_count: completedCount,
      percentage
    };
  });

  res.json({ objectives: objectivesList, progress_per_employee: progressPerEmployee });
});

// Crear nuevo Objetivo (Admin)
app.post('/api/objectives', (req, res) => {
  const { title, target_time, comments, user_id, area } = req.body;

  const targetProfile = memoryStore.profiles.find(p => p.id === user_id) || memoryStore.profiles[8];

  const newObj = {
    id: 'o_' + Date.now(),
    title,
    target_time,
    comments: comments || 'Sin comentarios adicionales.',
    user_id: targetProfile.id,
    assigned_to_name: targetProfile.full_name,
    status: 'pendiente',
    area: area || targetProfile.default_area
  };

  memoryStore.objectives.push(newObj);
  res.json({ success: true, objective: newObj });
});

// Actualizar Estado de Objetivo (Usuario pasa de estado en Mini Kanban)
app.patch('/api/objectives/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const obj = memoryStore.objectives.find(o => o.id === id);
  if (!obj) return res.status(404).json({ error: 'Objetivo no encontrado' });

  if (status) obj.status = status;
  res.json({ success: true, objective: obj });
});

// Dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
  const userId = req.query.user_id || 'u9';
  const month = req.query.month || '2026-08';

  const userEntries = memoryStore.time_entries.filter(
    e => e.user_id === userId && e.entry_date.startsWith(month)
  );

  const totalWorkedHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
  const todayEntry = memoryStore.time_entries.find(e => e.user_id === userId && e.entry_date === '2026-08-24');

  res.json({
    user_id: userId,
    month,
    total_worked_hours: Math.round(totalWorkedHours * 10) / 10,
    target_monthly_hours: 160,
    percentage_completed: Math.round((totalWorkedHours / 160) * 100),
    completed_days_count: userEntries.length,
    today_entry: todayEntry || null
  });
});

app.post('/api/time/clock-range', (req, res) => {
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
      user_id: user_id || 'u9',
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

  res.json({ success: true, entry, total_worked_hours: totalHours });
});

app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-24';
  const userId = req.query.user_id || 'u9';
  const logs = memoryStore.time_logs.filter(l => l.user_id === userId && l.log_date === date);

  res.json({ date, user_id: userId, logs });
});

app.post('/api/time/tempo', (req, res) => {
  const { user_id, date, start_time, end_time, description, area, client_name, cuit } = req.body;

  const newLog = {
    id: 'tl_' + Date.now(),
    user_id: user_id || 'u9',
    log_date: date || '2026-08-24',
    start_time,
    end_time,
    description,
    area: area || 'impositiva',
    client_name: client_name || 'TechCorp Argentina S.A.',
    cuit: cuit || '30-71234567-8'
  };

  memoryStore.time_logs.push(newLog);
  res.json({ success: true, log: newLog });
});

app.delete('/api/time/tempo/:id', (req, res) => {
  const { id } = req.params;
  memoryStore.time_logs = memoryStore.time_logs.filter(l => l.id !== id);
  res.json({ success: true });
});

app.get('/api/calendar/user-shifts', (req, res) => {
  const userId = req.query.user_id || 'u9';
  const shifts = memoryStore.work_shifts.filter(s => s.user_id === userId);
  const entries = memoryStore.time_entries.filter(e => e.user_id === userId);

  res.json({ shifts, entries });
});

app.get('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const tasks = memoryStore.tasks.filter(t => t.area === area);
  res.json({ area, tasks });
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
  res.json({ success: true, task: newTask });
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority, assigned_to_name } = req.body;

  const task = memoryStore.tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tarea no encontrada' });

  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (assigned_to_name) task.assigned_to_name = assigned_to_name;

  res.json({ success: true, task });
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

  res.json({ audit: auditData });
});

app.listen(PORT, () => {
  console.log(`Servidor Contable ejecutándose en http://localhost:${PORT}`);
});
