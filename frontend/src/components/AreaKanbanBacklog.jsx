import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, ListFilter, User, Building2 } from 'lucide-react';
import { API_BASE } from '../config';

export default function AreaKanbanBacklog({ activeArea, profiles, clients }) {
  const [tasks, setTasks] = useState([]);
  const [viewMode, setViewMode] = useState('kanban');

  const [newTitle, setNewTitle] = useState('');
  const [newClientCuit, setNewClientCuit] = useState(clients[0]?.cuit || '30-71234567-8');
  const [newAssignee, setNewAssignee] = useState(profiles[0]?.full_name || 'Perfil 1 (Admin)');
  const [newDueDate, setNewDueDate] = useState('2026-08-30');
  const [newPriority, setNewPriority] = useState('media');

  const fetchTasks = () => {
    fetch(`${API_BASE}/api/areas/${activeArea}/tasks`)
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

    fetch(`${API_BASE}/api/areas/${activeArea}/tasks`, {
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
    fetch(`${API_BASE}/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then(res => res.json())
      .then(() => fetchTasks());
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'alta': return <span className="bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Alta</span>;
      case 'media': return <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Media</span>;
      case 'baja': return <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Baja</span>;
      default: return <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded">{p}</span>;
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 capitalize">
              Tablero & Backlog: {activeArea}
            </h2>
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {tasks.length} Tareas
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestión de vencimientos y asignación por colaborador
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
          <button
            type="button"
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500'
            }`}
            onClick={() => setViewMode('kanban')}
          >
            <CheckSquare className="w-3.5 h-3.5 text-indigo-600" /> Kanban
          </button>

          <button
            type="button"
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === 'backlog' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500'
            }`}
            onClick={() => setViewMode('backlog')}
          >
            <ListFilter className="w-3.5 h-3.5 text-indigo-600" /> Backlog
          </button>
        </div>
      </div>

      {/* FORMULARIO ASIGNAR TAREA - BOTÓN MÁS CHICO Y REORGANIZADO */}
      <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-indigo-600" /> Asignar Tarea en {activeArea}
        </h3>

        <form onSubmit={handleCreateTask} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 items-end">
          <div className="md:col-span-4">
            <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">Título de la Tarea</label>
            <input
              type="text"
              placeholder="ej. Liquidación IVA / Balances..."
              className="modern-input w-full text-xs py-1.5 px-2.5"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">Cliente / CUIT</label>
            <select
              className="modern-input w-full text-xs py-1.5 px-2"
              value={newClientCuit}
              onChange={(e) => setNewClientCuit(e.target.value)}
            >
              {clients.map(c => (
                <option key={c.id} value={c.cuit}>
                  {c.business_name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">Asignar a</label>
            <select
              className="modern-input w-full text-xs py-1.5 px-2"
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
            <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">Vencimiento</label>
            <input
              type="date"
              className="modern-input w-full text-xs font-mono py-1.5 px-2"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              required
            />
          </div>

          {/* BOTÓN COMPACTO MÁS PEQUEÑO */}
          <div className="md:col-span-1 flex justify-end">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg px-3 py-1.5 text-xs transition duration-150 flex items-center justify-center gap-1 shadow-sm shrink-0 w-full md:w-auto"
              title="Asignar Tarea"
            >
              <Plus className="w-3.5 h-3.5" /> <span className="md:hidden">Asignar</span>
            </button>
          </div>
        </form>
      </div>

      {/* VISTA KANBAN */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Pendiente */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                Pendiente
              </span>
              <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'pendiente').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'pendiente').map(t => (
              <div key={t.id} className="bg-white border border-slate-200/80 rounded-xl p-3 flex flex-col gap-1.5 hover:border-slate-300 shadow-sm transition">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900">{t.title}</h4>
                  {getPriorityBadge(t.priority)}
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 mt-1">
                  <span className="flex items-center gap-1 text-indigo-700 font-bold">
                    <User className="w-3 h-3 text-indigo-600" /> {t.assigned_to_name}
                  </span>
                  <span className="font-mono text-slate-400 text-[10px]">{t.due_date}</span>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-indigo-700 font-semibold px-2 py-0.5 rounded transition cursor-pointer"
                    onClick={() => handleUpdateStatus(t.id, 'en_proceso')}
                  >
                    En Proceso →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* En Proceso */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block"></span>
                En Proceso
              </span>
              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'en_proceso').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'en_proceso').map(t => (
              <div key={t.id} className="bg-white border border-indigo-200/80 rounded-xl p-3 flex flex-col gap-1.5 hover:border-indigo-300 shadow-sm transition">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900">{t.title}</h4>
                  {getPriorityBadge(t.priority)}
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 mt-1">
                  <span className="flex items-center gap-1 text-indigo-700 font-bold">
                    <User className="w-3 h-3 text-indigo-600" /> {t.assigned_to_name}
                  </span>
                  <span className="font-mono text-indigo-600 text-[10px] font-semibold">{t.due_date}</span>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded transition cursor-pointer"
                    onClick={() => handleUpdateStatus(t.id, 'completada')}
                  >
                    Completar ✓
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Completado */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                Completado
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-mono text-[10px]">
                {tasks.filter(t => t.status === 'completada').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'completada').map(t => (
              <div key={t.id} className="bg-white border border-slate-200/80 rounded-xl p-3 flex flex-col gap-1 opacity-80">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-400 line-through">{t.title}</h4>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.2 rounded">OK</span>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{t.client}</span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-100 mt-1">
                  <span>Asignado: {t.assigned_to_name}</span>
                  <span className="text-emerald-600 font-bold">Finalizada</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VISTA BACKLOG */}
      {viewMode === 'backlog' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs text-slate-700 min-w-[600px]">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Tarea</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Asignado a</th>
                <th className="p-3">Vencimiento</th>
                <th className="p-3">Prioridad</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {tasks.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition duration-150">
                  <td className="p-3 font-bold text-slate-900">{t.title}</td>
                  <td className="p-3 text-slate-500">{t.client}</td>
                  <td className="p-3 text-indigo-700 font-bold">{t.assigned_to_name}</td>
                  <td className="p-3 font-mono text-slate-500">{t.due_date}</td>
                  <td className="p-3">{getPriorityBadge(t.priority)}</td>
                  <td className="p-3">
                    <select
                      className="modern-input text-xs py-1 px-2"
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
