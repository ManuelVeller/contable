const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client if env vars exist, otherwise use fallback in-memory store
const supabaseUrl = process.env.SUPABASE_URL || 'https://example.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'dummy_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// =====================================================================
// IN-MEMORY SEED STORE (Garantiza funcionamiento instantáneo sin configuración previa)
// =====================================================================
let memoryStore = {
  profiles: [
    { id: 'u1', email: 'admin@estudiocontable.com', full_name: 'Dra. Valeria Gómez', role: 'admin', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
    { id: 'u2', email: 'rrhh@estudiocontable.com', full_name: 'Lic. Martín Peralta', role: 'rrhh', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150' },
    { id: 'u3', email: 'junior@estudiocontable.com', full_name: 'Carlos Benítez', role: 'junior', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }
  ],
  clients: [
    { id: 'c1', cuit: '30-71234567-8', business_name: 'TechCorp Argentina S.A.', tax_condition: 'Responsable Inscripto' },
    { id: 'c2', cuit: '30-68912345-4', business_name: 'Distribuidora del Sur SRL', tax_condition: 'Responsable Inscripto' },
    { id: 'c3', cuit: '20-34567890-9', business_name: 'Estudio Creativo', tax_condition: 'Monotributo' }
  ],
  time_entries: [
    { id: 'e1', user_id: 'u3', entry_date: '2026-08-23', clock_in: '08:00', clock_out: '16:30', status: 'completed', total_worked_hours: 8.5 },
    { id: 'e2', user_id: 'u3', entry_date: '2026-08-22', clock_in: '08:00', clock_out: '17:00', status: 'completed', total_worked_hours: 9.0 },
    { id: 'e3', user_id: 'u3', entry_date: '2026-08-21', clock_in: '08:15', clock_out: '16:45', status: 'completed', total_worked_hours: 8.5 },
    { id: 'e4', user_id: 'u3', entry_date: '2026-08-20', clock_in: '08:00', clock_out: '17:00', status: 'completed', total_worked_hours: 9.0 },
    { id: 'e5', user_id: 'u3', entry_date: '2026-08-19', clock_in: '08:00', clock_out: '16:00', status: 'completed', total_worked_hours: 8.0 }
  ],
  time_logs: [
    { id: 'tl1', user_id: 'u3', log_date: '2026-08-23', start_time: '08:00', end_time: '10:00', description: 'Ingreso y revisión de liquidaciones IVA AFIP', area: 'impositiva', client_name: 'TechCorp Argentina S.A.' },
    { id: 'tl2', user_id: 'u3', log_date: '2026-08-23', start_time: '10:00', end_time: '11:30', description: 'Reunión con Marketing y revisión de propuesta', area: 'contable', client_name: 'Estudio Creativo' },
    { id: 'tl3', user_id: 'u3', log_date: '2026-08-23', start_time: '12:00', end_time: '14:30', description: 'Liquidación Formulario 931 Sueldos CCT Comercio', area: 'laboral', client_name: 'Distribuidora del Sur SRL' },
    { id: 'tl4', user_id: 'u3', log_date: '2026-08-23', start_time: '14:30', end_time: '16:30', description: 'Auditoría de arqueo de caja y asientos de cierre', area: 'contable', client_name: 'TechCorp Argentina S.A.' }
  ],
  work_shifts: [
    { id: 's1', user_id: 'u3', shift_date: '2026-08-24', start_time: '08:00', end_time: '17:00', assigned_area: 'impositiva', notes: 'Vencimiento IVA AFIP' },
    { id: 's2', user_id: 'u3', shift_date: '2026-08-25', start_time: '08:00', end_time: '17:00', assigned_area: 'laboral', notes: 'Liquidación F.931' },
    { id: 's3', user_id: 'u3', shift_date: '2026-08-26', start_time: '08:00', end_time: '17:00', assigned_area: 'contable', notes: 'Cierre Balance Anual' },
    { id: 's4', user_id: 'u3', shift_date: '2026-08-27', start_time: '08:00', end_time: '17:00', assigned_area: 'vencimientos', notes: 'Presentación Convenio Multilateral' },
    { id: 's5', user_id: 'u3', shift_date: '2026-08-28', start_time: '08:00', end_time: '17:00', assigned_area: 'societario', notes: 'Trámites IGJ y Actas' }
  ],
  tasks: [
    { id: 't1', title: 'Liquidación IVA Agosto 2026', area: 'impositiva', client: 'TechCorp Argentina S.A.', due_date: '2026-08-25', status: 'en_proceso', priority: 'alta' },
    { id: 't2', title: 'Presentación Formulario 931 AFIP', area: 'laboral', client: 'Distribuidora del Sur SRL', due_date: '2026-08-26', status: 'pendiente', priority: 'alta' },
    { id: 't3', title: 'Auditoría de Estados Contables', area: 'contable', client: 'TechCorp Argentina S.A.', due_date: '2026-08-30', status: 'en_proceso', priority: 'media' },
    { id: 't4', title: 'Dictamen de Inscripción IGJ', area: 'societario', client: 'Estudio Creativo', due_date: '2026-09-02', status: 'pendiente', priority: 'media' },
    { id: 't5', title: 'Anticipos Impuesto a las Ganancias', area: 'vencimientos', client: 'TechCorp Argentina S.A.', due_date: '2026-08-27', status: 'pendiente', priority: 'alta' }
  ]
};

// =====================================================================
// RUTAS API DE LA APLICACIÓN
// =====================================================================

// 1. Perfiles y Cambio de Rol para testing
app.get('/api/profiles', (req, res) => {
  res.json({ profiles: memoryStore.profiles });
});

// 2. Estadísticas del usuario (Contador de Horas Mensuales)
app.get('/api/dashboard/stats', (req, res) => {
  const userId = req.query.user_id || 'u3';
  const month = req.query.month || '2026-08';

  const userEntries = memoryStore.time_entries.filter(
    e => e.user_id === userId && e.entry_date.startsWith(month)
  );

  const totalWorkedHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
  const targetMonthlyHours = 160;
  const percentage = Math.round((totalWorkedHours / targetMonthlyHours) * 100);

  const todayEntry = memoryStore.time_entries.find(
    e => e.user_id === userId && e.entry_date === '2026-08-23'
  );

  res.json({
    user_id: userId,
    month,
    total_worked_hours: Math.round(totalWorkedHours * 10) / 10,
    target_monthly_hours: targetMonthlyHours,
    percentage_completed: percentage,
    completed_days_count: userEntries.length,
    today_status: todayEntry ? todayEntry.status : 'not_started',
    today_clock_in: todayEntry ? todayEntry.clock_in : null,
    today_clock_out: todayEntry ? todayEntry.clock_out : null
  });
});

// 3. Fichado de Ingreso / Egreso
app.post('/api/time/clock-in', (req, res) => {
  const { user_id, time, date } = req.body;
  const entryDate = date || '2026-08-23';
  const clockInTime = time || '08:00';

  let entry = memoryStore.time_entries.find(
    e => e.user_id === user_id && e.entry_date === entryDate
  );

  if (!entry) {
    entry = {
      id: 'e_' + Date.now(),
      user_id: user_id || 'u3',
      entry_date: entryDate,
      clock_in: clockInTime,
      clock_out: null,
      status: 'in_progress',
      total_worked_hours: 0
    };
    memoryStore.time_entries.push(entry);
  } else {
    entry.clock_in = clockInTime;
    entry.status = 'in_progress';
  }

  res.json({ success: true, entry });
});

app.post('/api/time/clock-out', (req, res) => {
  const { user_id, time, date } = req.body;
  const entryDate = date || '2026-08-23';
  const clockOutTime = time || '17:00';

  let entry = memoryStore.time_entries.find(
    e => e.user_id === user_id && e.entry_date === entryDate
  );

  if (entry) {
    entry.clock_out = clockOutTime;
    entry.status = 'completed';
    // Calculate simple duration
    const inH = parseInt(entry.clock_in.split(':')[0]);
    const outH = parseInt(clockOutTime.split(':')[0]);
    entry.total_worked_hours = Math.max(0, outH - inH);
  }

  res.json({ success: true, entry });
});

// 4. Jira Tempo Daily Timeline Logs
app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-23';
  const userId = req.query.user_id || 'u3';

  const entry = memoryStore.time_entries.find(
    e => e.user_id === userId && e.entry_date === date
  );

  const logs = memoryStore.time_logs.filter(
    l => l.user_id === userId && l.log_date === date
  );

  res.json({
    date,
    user_id: userId,
    clock_in: entry ? entry.clock_in : '08:00',
    clock_out: entry ? entry.clock_out : null,
    logs,
    clients: memoryStore.clients
  });
});

app.post('/api/time/tempo', (req, res) => {
  const { user_id, date, start_time, end_time, description, area, client_name } = req.body;

  const newLog = {
    id: 'tl_' + Date.now(),
    user_id: user_id || 'u3',
    log_date: date || '2026-08-23',
    start_time,
    end_time,
    description,
    area: area || 'impositiva',
    client_name: client_name || 'TechCorp Argentina S.A.'
  };

  memoryStore.time_logs.push(newLog);

  // Recalculate total hours for today's entry
  const todayLogs = memoryStore.time_logs.filter(l => l.user_id === newLog.user_id && l.log_date === newLog.log_date);
  let totalMinutes = 0;
  todayLogs.forEach(l => {
    const sH = parseInt(l.start_time.split(':')[0]), sM = parseInt(l.start_time.split(':')[1] || 0);
    const eH = parseInt(l.end_time.split(':')[0]), eM = parseInt(l.end_time.split(':')[1] || 0);
    totalMinutes += (eH * 60 + eM) - (sH * 60 + sM);
  });

  let entry = memoryStore.time_entries.find(e => e.user_id === newLog.user_id && e.entry_date === newLog.log_date);
  if (entry) {
    entry.total_worked_hours = Math.round((totalMinutes / 60) * 10) / 10;
  }

  res.json({ success: true, log: newLog });
});

app.delete('/api/time/tempo/:id', (req, res) => {
  const { id } = req.params;
  memoryStore.time_logs = memoryStore.time_logs.filter(l => l.id !== id);
  res.json({ success: true });
});

// 5. Calendar and Work Shifts
app.get('/api/calendar/shifts', (req, res) => {
  const userId = req.query.user_id || 'u3';
  const shifts = memoryStore.work_shifts.filter(s => s.user_id === userId);
  const completedEntries = memoryStore.time_entries.filter(e => e.user_id === userId);

  res.json({ shifts, completedEntries });
});

// 6. Panel Especial de Gestión de Gente (RRHH & Admin) - Acceso restringido por Rol
app.get('/api/people/employees', (req, res) => {
  const currentUserId = req.query.user_id || 'u3';
  const currentUser = memoryStore.profiles.find(p => p.id === currentUserId);

  if (!currentUser || !['admin', 'rrhh'].includes(currentUser.role)) {
    return res.status(403).json({
      error: 'Acceso Denegado. Solo perfiles autorizados (Socio/Admin o RRHH) pueden acceder al Panel de Gente.'
    });
  }

  // Summary per employee
  const employeeData = memoryStore.profiles.map(p => {
    const pEntries = memoryStore.time_entries.filter(e => e.user_id === p.id);
    const totalHours = pEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
    const todayEntry = pEntries.find(e => e.entry_date === '2026-08-23');

    return {
      profile: p,
      total_hours_month: totalHours,
      completed_days: pEntries.length,
      today_status: todayEntry ? todayEntry.status : 'not_started',
      today_clock_in: todayEntry ? todayEntry.clock_in : '-'
    };
  });

  res.json({
    authorized: true,
    employees: employeeData,
    shifts: memoryStore.work_shifts
  });
});

app.post('/api/people/assign-shift', (req, res) => {
  const { user_id, target_user_id, shift_date, start_time, end_time, assigned_area, notes } = req.body;
  
  const currentUser = memoryStore.profiles.find(p => p.id === user_id);
  if (!currentUser || !['admin', 'rrhh'].includes(currentUser.role)) {
    return res.status(403).json({ error: 'No tienes permisos para asignar turnos.' });
  }

  const newShift = {
    id: 's_' + Date.now(),
    user_id: target_user_id,
    shift_date,
    start_time,
    end_time,
    assigned_area,
    notes
  };

  memoryStore.work_shifts.push(newShift);
  res.json({ success: true, shift: newShift });
});

// 7. Áreas de Trabajo y Tareas
app.get('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const filteredTasks = memoryStore.tasks.filter(t => t.area === area);
  res.json({ area, tasks: filteredTasks });
});

app.post('/api/areas/:area/tasks', (req, res) => {
  const { area } = req.params;
  const { title, client, due_date, priority } = req.body;

  const newTask = {
    id: 't_' + Date.now(),
    title,
    area,
    client: client || 'Cliente General',
    due_date: due_date || '2026-08-30',
    status: 'pendiente',
    priority: priority || 'media'
  };

  memoryStore.tasks.push(newTask);
  res.json({ success: true, task: newTask });
});

app.listen(PORT, () => {
  console.log(`Backend de Estudio Contable corriendo en el puerto ${PORT}`);
});
