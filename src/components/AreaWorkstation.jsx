import React, { useState, useEffect } from 'react';
import { Layers, Plus, CheckCircle2, Clock, AlertTriangle, FileText } from 'lucide-react';

export default function AreaWorkstation({ areaKey, areaName, areaColor }) {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newClient, setNewClient] = useState('');

  useEffect(() => {
    fetch(`/api/areas/${areaKey}/tasks`)
      .then(res => res.json())
      .then(data => {
        if (data.tasks) setTasks(data.tasks);
      })
      .catch(err => console.error(err));
  }, [areaKey]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTitle) return;

    fetch(`/api/areas/${areaKey}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, client: newClient || 'TechCorp Argentina S.A.' })
    })
      .then(res => res.json())
      .then(data => {
        if (data.task) {
          setTasks([...tasks, data.task]);
          setNewTitle('');
          setNewClient('');
        }
      });
  };

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${areaColor}`}>
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{areaName}</h2>
            <p className="text-xs text-slate-400">Tablero de Operaciones y Liquidaciones de la sección</p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
          {tasks.length} Tareas Activas
        </span>
      </div>

      {/* Formulario rápido para crear tareas de área */}
      <form onSubmit={handleCreateTask} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder={`Nueva tarea en ${areaName}...`}
          className="form-input text-xs flex-1"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Cliente / CUIT..."
          className="form-input text-xs w-48"
          value={newClient}
          onChange={(e) => setNewClient(e.target.value)}
        />
        <button type="submit" className="btn-primary text-xs shrink-0">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </form>

      {/* Lista de Tareas Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>Pendientes</span>
            <span className="bg-amber-500/20 px-2 py-0.5 rounded text-[10px]">
              {tasks.filter(t => t.status === 'pendiente').length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {tasks.filter(t => t.status === 'pendiente').map(t => (
              <div key={t.id} className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
                <div className="text-xs font-bold text-white mb-1">{t.title}</div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>{t.client}</span>
                  <span className="text-amber-300 font-mono">{t.due_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>En Proceso</span>
            <span className="bg-indigo-500/20 px-2 py-0.5 rounded text-[10px]">
              {tasks.filter(t => t.status === 'en_proceso').length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {tasks.filter(t => t.status === 'en_proceso').map(t => (
              <div key={t.id} className="p-3 bg-slate-800/80 rounded-lg border border-indigo-500/30">
                <div className="text-xs font-bold text-white mb-1">{t.title}</div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>{t.client}</span>
                  <span className="text-indigo-300 font-mono">{t.due_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>Completadas</span>
            <span className="bg-emerald-500/20 px-2 py-0.5 rounded text-[10px]">
              {tasks.filter(t => t.status === 'completada').length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {tasks.filter(t => t.status === 'completada').map(t => (
              <div key={t.id} className="p-3 bg-slate-800/80 rounded-lg border border-emerald-500/30">
                <div className="text-xs font-bold text-white mb-1 line-through text-slate-400">{t.title}</div>
                <div className="text-[11px] text-slate-500 flex justify-between">
                  <span>{t.client}</span>
                  <span className="text-emerald-400">OK</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
