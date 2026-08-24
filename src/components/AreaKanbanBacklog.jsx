import React, { useState, useEffect } from 'react';
import { Layers, Plus, CheckSquare, ListFilter, User, Calendar, AlertCircle, Building2 } from 'lucide-react';

export default function AreaKanbanBacklog({ activeArea, profiles, clients }) {
  const [tasks, setTasks] = useState([]);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'backlog'

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newClientCuit, setNewClientCuit] = useState(clients[0]?.cuit || '30-71234567-8');
  const [newAssignee, setNewAssignee] = useState(profiles[0]?.full_name || 'Carlos Benítez');
  const [newDueDate, setNewDueDate] = useState('2026-08-30');
  const [newPriority, setNewPriority] = useState('media');

  const fetchTasks = () => {
    fetch(`/api/areas/${activeArea}/tasks`)
      .then(res => res.json())
      .then(data => {
        if (data.tasks) setTasks(data.tasks);
      });
  };

  useEffect(() => {
    fetchTasks();
  }, [activeArea]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTitle) return;

    const selectedClient = clients.find(c => c.cuit === newClientCuit) || clients[0];

    fetch(`/api/areas/${activeArea}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        client: selectedClient ? selectedClient.business_name : 'Cliente General',
        cuit: newClientCuit,
        assigned_to_name: newAssignee,
        due_date: newDueDate,
        priority: newPriority
      })
    })
      .then(res => res.json())
      .then(() => {
        setNewTitle('');
        fetchTasks();
      });
  };

  const handleUpdateStatus = (taskId, newStatus) => {
    fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then(res => res.json())
      .then(() => fetchTasks());
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'alta': return <span className="badge badge-rose">Prioridad Alta</span>;
      case 'media': return <span className="badge badge-amber">Prioridad Media</span>;
      case 'baja': return <span className="badge badge-slate">Prioridad Baja</span>;
      default: return <span className="badge badge-slate">{p}</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header del Tablero / Backlog */}
      <div className="saas-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white capitalize">
              Tablero & Backlog: {activeArea}
            </h2>
            <span className="badge badge-indigo">{tasks.length} Tareas</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Gestión independiente de vencimientos y asignación de tareas por colaborador
          </p>
        </div>

        {/* Mode Switcher: Kanban vs Backlog */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-md border border-slate-800">
          <button
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
            onClick={() => setViewMode('kanban')}
          >
            <CheckSquare className="w-3.5 h-3.5" /> Kanban
          </button>

          <button
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === 'backlog' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
            onClick={() => setViewMode('backlog')}
          >
            <ListFilter className="w-3.5 h-3.5" /> Backlog
          </button>
        </div>
      </div>

      {/* Formulario para Asignar / Crear Nueva Tarea */}
      <div className="saas-card">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-400" /> Crear y Asignar Tarea en {activeArea}
        </h3>

        <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Título de la Tarea</label>
            <input
              type="text"
              placeholder="ej. Liquidación IVA / Balances Anuales..."
              className="saas-input text-xs"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Cliente / CUIT</label>
            <select
              className="saas-input text-xs bg-slate-900"
              value={newClientCuit}
              onChange={(e) => setNewClientCuit(e.target.value)}
            >
              {clients.map(c => (
                <option key={c.id} value={c.cuit}>
                  {c.business_name} ({c.cuit})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Asignar a</label>
            <select
              className="saas-input text-xs bg-slate-900"
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
            >
              {profiles.map(p => (
                <option key={p.id} value={p.full_name}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Vencimiento</label>
            <input
              type="date"
              className="saas-input text-xs font-mono"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-3 rounded-md text-xs transition flex justify-center items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Asignar Tarea
            </button>
          </div>
        </form>
      </div>

      {/* VISTA KANBAN */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Columna 1: Pendiente */}
          <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                Pendiente
              </span>
              <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'pendiente').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'pendiente').map(t => (
              <div key={t.id} className="kanban-card flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">{t.title}</h4>
                  {getPriorityBadge(t.priority)}
                </div>

                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                  <span>{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 mt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-semibold">
                    <User className="w-3 h-3 text-indigo-400" /> {t.assigned_to_name}
                  </span>
                  <span className="font-mono text-slate-500">{t.due_date}</span>
                </div>

                <div className="flex justify-end gap-1 mt-1">
                  <button
                    className="text-[10px] bg-slate-800 hover:bg-slate-700 text-indigo-300 px-2 py-1 rounded transition"
                    onClick={() => handleUpdateStatus(t.id, 'en_proceso')}
                  >
                    Mover a En Proceso →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Columna 2: En Proceso */}
          <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span>
                En Proceso
              </span>
              <span className="bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'en_proceso').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'en_proceso').map(t => (
              <div key={t.id} className="kanban-card flex flex-col gap-2 border-indigo-500/30">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">{t.title}</h4>
                  {getPriorityBadge(t.priority)}
                </div>

                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                  <span>{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 mt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-semibold">
                    <User className="w-3 h-3 text-indigo-400" /> {t.assigned_to_name}
                  </span>
                  <span className="font-mono text-indigo-400">{t.due_date}</span>
                </div>

                <div className="flex justify-end gap-1 mt-1">
                  <button
                    className="text-[10px] bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 px-2 py-1 rounded transition border border-emerald-500/30"
                    onClick={() => handleUpdateStatus(t.id, 'completada')}
                  >
                    Completar ✓
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Columna 3: Completado */}
          <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                Completado
              </span>
              <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'completada').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'completada').map(t => (
              <div key={t.id} className="kanban-card flex flex-col gap-2 border-emerald-500/30 opacity-75">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-300 line-through">{t.title}</h4>
                  <span className="badge badge-emerald">OK</span>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-slate-600 shrink-0" />
                  <span>{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/80 mt-1">
                  <span>Asignado: {t.assigned_to_name}</span>
                  <span className="text-emerald-400">Finalizada</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VISTA BACKLOG (LISTA DATA-DENSE ESTILO LINEAR) */}
      {viewMode === 'backlog' && (
        <div className="saas-card overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Tarea</th>
                <th className="p-3">Cliente / CUIT</th>
                <th className="p-3">Asignado a</th>
                <th className="p-3">Vencimiento</th>
                <th className="p-3">Prioridad</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {tasks.map(t => (
                <tr key={t.id} className="hover:bg-slate-800/30 transition">
                  <td className="p-3 font-semibold text-white">{t.title}</td>
                  <td className="p-3 text-slate-400">
                    <div>{t.client}</div>
                    <div className="text-[10px] font-mono text-slate-500">{t.cuit}</div>
                  </td>
                  <td className="p-3 text-indigo-300 font-semibold">{t.assigned_to_name}</td>
                  <td className="p-3 font-mono text-slate-400">{t.due_date}</td>
                  <td className="p-3">{getPriorityBadge(t.priority)}</td>
                  <td className="p-3">
                    <select
                      className="bg-slate-900 text-xs text-slate-300 border border-slate-700 rounded px-2 py-1"
                      value={t.status}
                      onChange={(e) => handleUpdateStatus(t.id, e.target.value)}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="en_proceso">En Proceso</option>
                      <option value="completada">Completada</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
