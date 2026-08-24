const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || 'https://example.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'dummy_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// =====================================================================
// IN-MEMORY SEED STORE (Perfil Usuario y Admin + Turnos/Francos)
// =====================================================================
let memoryStore = {
  profiles: [
    {
      id: 'u1',
      email: 'carlos.benitez@estudiocontable.com',
      full_name: 'Carlos Benítez',
      role: 'usuario', // Perfil Usuario
      default_area: 'impositiva',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      notes: 'Analista de Liquidaciones de IVA y Convenio Multilateral.'
    },
    {
      id: 'u2',
      email: 'valeria.gomez@estudiocontable.com',
      full_name: 'Dra. Valeria Gómez',
      role: 'admin', // Perfil Admin
      default_area: 'contable',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      notes: 'Socia Administradora y supervisora general del estudio.'
    }
  ],
  clients: [
    { id: 'c1', cuit: '30-71234567-8', business_name: 'TechCorp Argentina S.A.', tax_condition: 'Responsable Inscripto' },
    { id: 'c2', cuit: '30-68912345-4', business_name: 'Distribuidora del Sur SRL', tax_condition: 'Responsable Inscripto' },
    { id: 'c3', cuit: '20-34567890-9', business_name: 'Estudio Creativo Mono', tax_condition: 'Monotributo' }
  ],
  time_entries: [
    { id: 'e1', user_id: 'u1', entry_date: '2026-08-24', clock_in: '08:00', clock_out: '16:30', status: 'completed', total_worked_hours: 8.5 },
    { id: 'e2', user_id: 'u1', entry_date: '2026-08-23', clock_in: '08:00', clock_out: '17:00', status: 'completed', total_worked_hours: 9.0 },
    { id: 'e3', user_id: 'u1', entry_date: '2026-08-22', clock_in: '08:15', clock_out: '16:45', status: 'completed', total_worked_hours: 8.5 }
  ],
  time_logs: [
    { id: 'tl1', user_id: 'u1', log_date: '2026-08-24', start_time: '08:00', end_time: '10:00', description: 'Revisión y carga de DDJJ IVA AFIP (F.2002)', area: 'impositiva', client_name: 'TechCorp Argentina S.A.', cuit: '30-71234567-8' },
    { id: 'tl2', user_id: 'u1', log_date: '2026-08-24', start_time: '10:00', end_time: '12:30', description: 'Liquidación Formulario 931 Sueldos CCT Comercio', area: 'laboral', client_name: 'Distribuidora del Sur SRL', cuit: '30-68912345-4' },
    { id: 'tl3', user_id: 'u1', log_date: '2026-08-24', start_time: '13:00', end_time: '16:30', description: 'Auditoría de arqueo de caja y asientos de cierre', area: 'contable', client_name: 'TechCorp Argentina S.A.', cuit: '30-71234567-8' }
  ],
  // Calendario de Turnos y Francos
  work_shifts: [
    { id: 's1', user_id: 'u1', shift_date: '2026-08-24', shift_type: 'trabajo', start_time: '08:00', end_time: '17:00', assigned_area: 'impositiva', notes: 'Jornada Habitual' },
    { id: 's2', user_id: 'u1', shift_date: '2026-08-25', shift_type: 'trabajo', start_time: '08:00', end_time: '17:00', assigned_area: 'laboral', notes: 'Liquidación Sueldos' },
    { id: 's3', user_id: 'u1', shift_date: '2026-08-26', shift_type: 'trabajo', start_time: '08:00', end_time: '17:00', assigned_area: 'contable', notes: 'Cierre Balance' },
    { id: 's4', user_id: 'u1', shift_date: '2026-08-27', shift_type: 'franco', start_time: '-', end_time: '-', assigned_area: 'general', notes: 'Día Franco Semanal' },
    { id: 's5', user_id: 'u1', shift_date: '2026-08-28', shift_type: 'franco', start_time: '-', end_time: '-', assigned_area: 'general', notes: 'Día Franco Semanal' },
    { id: 's6', user_id: 'u1', shift_date: '2026-08-29', shift_type: 'trabajo', start_time: '08:00', end_time: '13:00', assigned_area: 'impositiva', notes: 'Guardia Sabatina' }
  ],
  tasks: [
    { id: 't1', title: 'Liquidación IVA Cierre Agosto', area: 'impositiva', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-26', status: 'en_proceso', priority: 'alta' },
    { id: 't2', title: 'Presentación Ingresos Brutos (CM03)', area: 'impositiva', client: 'Distribuidora del Sur SRL', cuit: '30-68912345-4', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-28', status: 'pendiente', priority: 'media' },
    { id: 't3', title: 'Liquidación Quincenal UOCRA', area: 'laboral', client: 'Distribuidora del Sur SRL', cuit: '30-68912345-4', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-25', status: 'en_proceso', priority: 'alta' },
    { id: 't4', title: 'Auditoría Anual Libro Inventario', area: 'contable', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-31', status: 'en_proceso', priority: 'alta' }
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

app.get('/api/dashboard/stats', (req, res) => {
  const userId = req.query.user_id || 'u1';
  const month = req.query.month || '2026-08';

  const userEntries = memoryStore.time_entries.filter(
    e => e.user_id === userId && e.entry_date.startsWith(month)
  );

  const totalWorkedHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
  const targetMonthlyHours = 160;
  const percentage = Math.round((totalWorkedHours / targetMonthlyHours) * 100);

  const todayEntry = memoryStore.time_entries.find(e => e.user_id === userId && e.entry_date === '2026-08-24');

  res.json({
    user_id: userId,
    month,
    total_worked_hours: Math.round(totalWorkedHours * 10) / 10,
    target_monthly_hours: targetMonthlyHours,
    percentage_completed: percentage,
    completed_days_count: userEntries.length,
    today_entry: todayEntry || null
  });
});

// Registrar Fichado de Ingreso y Egreso con Cálculo Automático de Horas
app.post('/api/time/clock-range', (req, res) => {
  const { user_id, date, clock_in, clock_out } = req.body;
  const entryDate = date || '2026-08-24';

  // Calcular horas trabajadas automáticamente
  let totalHours = 0;
  if (clock_in && clock_out) {
    const [inH, inM] = clock_in.split(':').map(Number);
    const [outH, outM] = clock_out.split(':').map(Number);
    const totalMinutes = (outH * 60 + outM) - (inH * 60 + inM);
    totalHours = Math.max(0, Math.round((totalMinutes / 60) * 10) / 10);
  }

  let entry = memoryStore.time_entries.find(e => e.user_id === user_id && e.entry_date === entryDate);
  if (!entry) {
    entry = {
      id: 'e_' + Date.now(),
      user_id: user_id || 'u1',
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

// Registro de Actividades Tempo
app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-24';
  const userId = req.query.user_id || 'u1';

  const logs = memoryStore.time_logs.filter(l => l.user_id === userId && l.log_date === date);
  const entry = memoryStore.time_entries.find(e => e.user_id === userId && e.entry_date === date);

  res.json({
    date,
    user_id: userId,
    logs,
    clock_in: entry ? entry.clock_in : '08:00',
    clock_out: entry ? entry.clock_out : '16:30',
    total_worked_hours: entry ? entry.total_worked_hours : 8.5
  });
});

app.post('/api/time/tempo', (req, res) => {
  const { user_id, date, start_time, end_time, description, area, client_name, cuit } = req.body;

  const newLog = {
    id: 'tl_' + Date.now(),
    user_id: user_id || 'u1',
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

// Calendario de Turnos y Francos
app.get('/api/calendar/user-shifts', (req, res) => {
  const userId = req.query.user_id || 'u1';
  const shifts = memoryStore.work_shifts.filter(s => s.user_id === userId);
  const entries = memoryStore.time_entries.filter(e => e.user_id === userId);

  res.json({ shifts, entries });
});

// Tareas Kanban/Backlog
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

app.listen(PORT, () => {
  console.log(`Servidor Contable ejecutándose en http://localhost:${PORT}`);
});
