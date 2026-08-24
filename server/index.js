const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client if env vars exist
const supabaseUrl = process.env.SUPABASE_URL || 'https://example.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'dummy_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// =====================================================================
// IN-MEMORY SEED STORE (Linear/SaaS Data Structure)
// =====================================================================
let memoryStore = {
  profiles: [
    {
      id: 'u1',
      email: 'valeria.gomez@estudiocontable.com',
      full_name: 'Dra. Valeria Gómez',
      role: 'socio',
      default_area: 'impositiva',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      notes: 'Encargada de la supervisión de inspecciones AFIP y Grandes Contribuyentes. Preferencia de contacto matutino.'
    },
    {
      id: 'u2',
      email: 'martin.peralta@estudiocontable.com',
      full_name: 'Lic. Martín Peralta',
      role: 'rrhh',
      default_area: 'laboral',
      avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
      notes: 'Líder del equipo de Liquidación de Sueldos y Convenios Colectivos (Comercio, UOCRA, Sanidad).'
    },
    {
      id: 'u3',
      email: 'carlos.benitez@estudiocontable.com',
      full_name: 'Carlos Benítez',
      role: 'senior',
      default_area: 'contable',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      notes: 'Especialista en cierres de balances anuales y auditoría de inventario. En proceso de capacitación CITI.'
    },
    {
      id: 'u4',
      email: 'sofia.martinez@estudiocontable.com',
      full_name: 'Sofia Martínez',
      role: 'junior',
      default_area: 'impositiva',
      avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
      notes: 'Analista asignada a carga de comprobantes e Ingresos Brutos Convenio Multilateral.'
    }
  ],
  clients: [
    { id: 'c1', cuit: '30-71234567-8', business_name: 'TechCorp Argentina S.A.', tax_condition: 'Responsable Inscripto' },
    { id: 'c2', cuit: '30-68912345-4', business_name: 'Distribuidora del Sur SRL', tax_condition: 'Responsable Inscripto' },
    { id: 'c3', cuit: '20-34567890-9', business_name: 'Estudio Creativo Mono', tax_condition: 'Monotributo' },
    { id: 'c4', cuit: '30-99887766-1', business_name: 'Logística e Importaciones SA', tax_condition: 'Responsable Inscripto' }
  ],
  time_entries: [
    { id: 'e1', user_id: 'u3', entry_date: '2026-08-24', clock_in: '08:00', clock_out: '16:30', status: 'completed', total_worked_hours: 8.5 },
    { id: 'e2', user_id: 'u3', entry_date: '2026-08-23', clock_in: '08:00', clock_out: '17:00', status: 'completed', total_worked_hours: 9.0 },
    { id: 'e3', user_id: 'u3', entry_date: '2026-08-22', clock_in: '08:15', clock_out: '16:45', status: 'completed', total_worked_hours: 8.5 }
  ],
  time_logs: [
    { id: 'tl1', user_id: 'u3', log_date: '2026-08-24', start_time: '08:00', end_time: '10:00', description: 'Revisión y carga de DDJJ IVA AFIP (F.2002)', area: 'impositiva', client_name: 'TechCorp Argentina S.A.', cuit: '30-71234567-8' },
    { id: 'tl2', user_id: 'u3', log_date: '2026-08-24', start_time: '10:00', end_time: '11:30', description: 'Reunión de avance de auditoría externa', area: 'contable', client_name: 'TechCorp Argentina S.A.', cuit: '30-71234567-8' },
    { id: 'tl3', user_id: 'u3', log_date: '2026-08-24', start_time: '12:00', end_time: '14:30', description: 'Liquidación F.931 CCT 130/90 Comercio', area: 'laboral', client_name: 'Distribuidora del Sur SRL', cuit: '30-68912345-4' },
    { id: 'tl4', user_id: 'u3', log_date: '2026-08-24', start_time: '14:30', end_time: '16:30', description: 'Conciliación bancaria y asientos de cierre', area: 'contable', client_name: 'Logística e Importaciones SA', cuit: '30-99887766-1' }
  ],
  tasks: [
    // AREA IMPOSITIVA
    { id: 't1', title: 'Liquidación IVA Cierre Agosto', area: 'impositiva', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Sofia Martínez', due_date: '2026-08-26', status: 'en_proceso', priority: 'alta' },
    { id: 't2', title: 'Presentación Ingresos Brutos (CM03)', area: 'impositiva', client: 'Distribuidora del Sur SRL', cuit: '30-68912345-4', assigned_to_name: 'Dra. Valeria Gómez', due_date: '2026-08-28', status: 'pendiente', priority: 'media' },
    { id: 't3', title: 'Recalculación de Anticipos Ganancias', area: 'impositiva', client: 'Logística e Importaciones SA', cuit: '30-99887766-1', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-30', status: 'completada', priority: 'baja' },

    // AREA LABORAL
    { id: 't4', title: 'Liquidación Quincenal UOCRA', area: 'laboral', client: 'Distribuidora del Sur SRL', cuit: '30-68912345-4', assigned_to_name: 'Lic. Martín Peralta', due_date: '2026-08-25', status: 'en_proceso', priority: 'alta' },
    { id: 't5', title: 'Carga de Certificados Novedades Sanidad', area: 'laboral', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Lic. Martín Peralta', due_date: '2026-08-29', status: 'pendiente', priority: 'media' },

    // AREA CONTABLE
    { id: 't6', title: 'Auditoría Anual Libro Inventario y Balances', area: 'contable', client: 'TechCorp Argentina S.A.', cuit: '30-71234567-8', assigned_to_name: 'Carlos Benítez', due_date: '2026-08-31', status: 'en_proceso', priority: 'alta' },
    { id: 't7', title: 'Arqueo de Caja y Valorización de Stocks', area: 'contable', client: 'Estudio Creativo Mono', cuit: '20-34567890-9', assigned_to_name: 'Carlos Benítez', due_date: '2026-09-02', status: 'pendiente', priority: 'baja' }
  ]
};

// =====================================================================
// RUTAS Y ENDPOINTS API
// =====================================================================

// 1. Obtener perfiles de integrantes del equipo
app.get('/api/profiles', (req, res) => {
  res.json({ profiles: memoryStore.profiles });
});

// Actualizar notas de una persona en el directorio
app.post('/api/people/notes', (req, res) => {
  const { user_id, notes } = req.body;
  const profile = memoryStore.profiles.find(p => p.id === user_id);
  if (profile) {
    profile.notes = notes;
    return res.json({ success: true, profile });
  }
  res.status(404).json({ error: 'Usuario no encontrado' });
});

// 2. Clientes y empresas
app.get('/api/clients', (req, res) => {
  res.json({ clients: memoryStore.clients });
});

// 3. Estadísticas del usuario (Resumen de Horas)
app.get('/api/dashboard/stats', (req, res) => {
  const userId = req.query.user_id || 'u3';
  const month = req.query.month || '2026-08';

  const userEntries = memoryStore.time_entries.filter(
    e => e.user_id === userId && e.entry_date.startsWith(month)
  );

  const totalWorkedHours = userEntries.reduce((sum, e) => sum + (e.total_worked_hours || 0), 0);
  const targetMonthlyHours = 160;
  const percentage = Math.round((totalWorkedHours / targetMonthlyHours) * 100);

  res.json({
    user_id: userId,
    month,
    total_worked_hours: Math.round(totalWorkedHours * 10) / 10,
    target_monthly_hours: targetMonthlyHours,
    percentage_completed: percentage,
    completed_days_count: userEntries.length
  });
});

// 4. Registro de Horas (Jira Tempo Style)
app.get('/api/time/tempo', (req, res) => {
  const date = req.query.date || '2026-08-24';
  const userId = req.query.user_id || 'u3';

  const logs = memoryStore.time_logs.filter(
    l => l.user_id === userId && l.log_date === date
  );

  res.json({
    date,
    user_id: userId,
    logs,
    clients: memoryStore.clients
  });
});

app.post('/api/time/tempo', (req, res) => {
  const { user_id, date, start_time, end_time, description, area, client_name, cuit } = req.body;

  const newLog = {
    id: 'tl_' + Date.now(),
    user_id: user_id || 'u3',
    log_date: date || '2026-08-24',
    start_time,
    end_time,
    description,
    area: area || 'impositiva',
    client_name: client_name || 'TechCorp Argentina S.A.',
    cuit: cuit || '30-71234567-8'
  };

  memoryStore.time_logs.push(newLog);

  // Actualizar resumen de horas diarias
  const todayLogs = memoryStore.time_logs.filter(l => l.user_id === newLog.user_id && l.log_date === newLog.log_date);
  let totalMinutes = 0;
  todayLogs.forEach(l => {
    const sH = parseInt(l.start_time.split(':')[0]), sM = parseInt(l.start_time.split(':')[1] || 0);
    const eH = parseInt(l.end_time.split(':')[0]), eM = parseInt(l.end_time.split(':')[1] || 0);
    totalMinutes += (eH * 60 + eM) - (sH * 60 + sM);
  });

  let entry = memoryStore.time_entries.find(e => e.user_id === newLog.user_id && e.entry_date === newLog.log_date);
  if (!entry) {
    entry = {
      id: 'e_' + Date.now(),
      user_id: newLog.user_id,
      entry_date: newLog.log_date,
      total_worked_hours: Math.round((totalMinutes / 60) * 10) / 10
    };
    memoryStore.time_entries.push(entry);
  } else {
    entry.total_worked_hours = Math.round((totalMinutes / 60) * 10) / 10;
  }

  res.json({ success: true, log: newLog });
});

app.delete('/api/time/tempo/:id', (req, res) => {
  const { id } = req.params;
  memoryStore.time_logs = memoryStore.time_logs.filter(l => l.id !== id);
  res.json({ success: true });
});

// 5. Tareas por Área (Kanban & Backlog)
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

// Actualizar estado o datos de una tarea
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
  console.log(`Servidor SaaS Contable escuchando en http://localhost:${PORT}`);
});
