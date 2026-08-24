import React, { useState, useEffect } from 'react';
import { Target, Plus, CheckCircle2, Clock, MessageSquare, User, TrendingUp, Filter } from 'lucide-react';

export default function AdminObjectivesView({ profiles, activeArea }) {
  const [objectives, setObjectives] = useState([]);
  const [employeeProgress, setEmployeeProgress] = useState([]);

  // Form State
  const [title, setTitle] = useState('');
  const [targetTime, setTargetTime] = useState('8 horas estipuladas / Fecha Límite 30/08');
  const [comments, setComments] = useState('');
  const [assignedUserId, setAssignedUserId] = useState(profiles[8]?.id || profiles[0]?.id || 'u9');

  const fetchObjectivesData = () => {
    fetch('/api/objectives')
      .then(res => res.json())
      .then(data => {
        if (data.objectives) setObjectives(data.objectives);
        if (data.progress_per_employee) setEmployeeProgress(data.progress_per_employee);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchObjectivesData();
  }, []);

  const handleCreateObjective = (e) => {
    e.preventDefault();
    if (!title || !targetTime) return;

    fetch('/api/objectives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        target_time: targetTime,
        comments,
        user_id: assignedUserId,
        area: activeArea
      })
    })
      .then(res => res.json())
      .then(() => {
        setTitle('');
        setComments('');
        fetchObjectivesData();
        alert('¡Objetivo asignado correctamente!');
      });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completado':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Completado ✓</span>;
      case 'en_proceso':
        return <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">En Proceso</span>;
      default:
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Pendiente</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER DE OBJETIVOS ADMIN */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Gestión & Asignación de Objetivos</h2>
            <p className="text-xs text-slate-500">
              Asigná metas de trabajo a los 13 colaboradores y auditá su línea de progreso en tiempo real
            </p>
          </div>
        </div>

        <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1 rounded-full font-mono">
          {objectives.length} Objetivos Totales Asignados
        </span>
      </div>

      {/* FORMULARIO DE ASIGNACIÓN DE OBJETIVOS (ADMIN) */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Asignar Nuevo Objetivo a un Colaborador
        </h3>

        <form onSubmit={handleCreateObjective} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Definición de la Actividad (Objetivo)</label>
            <input
              type="text"
              placeholder="ej. Cierre de Balances Anuales IGJ / Liquidación F.931..."
              className="modern-input w-full text-xs"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Tiempo para Realizarla (Plazo / Horas)</label>
            <input
              type="text"
              placeholder="ej. 8 horas estipuladas / Límite 30/08"
              className="modern-input w-full text-xs font-mono"
              value={targetTime}
              onChange={(e) => setTargetTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Empleado Asignado</label>
            <select
              className="modern-input w-full text-xs"
              value={assignedUserId}
              onChange={(e) => setAssignedUserId(e.target.value)}
            >
              {profiles.map(p => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.default_area.substring(0, 3).toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-12">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Comentarios e Instrucciones</label>
            <input
              type="text"
              placeholder="Escribí notas o comentarios adicionales del administrador sobre la meta..."
              className="modern-input w-full text-xs"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </div>

          <div className="md:col-span-12 flex justify-end mt-1">
            <button type="submit" className="modern-btn-primary py-2 px-5">
              <Plus className="w-4 h-4" /> Asignar Objetivo
            </button>
          </div>
        </form>
      </div>

      {/* LÍNEA DE PROGRESO DE OBJETIVOS COMPLETADOS POR CADA EMPLEADO (13 PERSONAS) */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Línea de Progreso de Objetivos por Colaborador</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {employeeProgress.map(item => (
            <div key={item.profile.id} className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-2.5 mb-2">
                <img
                  src={item.profile.avatar_url}
                  alt={item.profile.full_name}
                  className="w-8 h-8 rounded-full border border-slate-200 object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 truncate">{item.profile.full_name}</div>
                  <div className="text-[10px] text-slate-400 capitalize">{item.profile.default_area}</div>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {item.completed_count}/{item.total_count}
                </span>
              </div>

              {/* LÍNEA VISUAL DE PROGRESO DE OBJETIVOS */}
              <div>
                <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-1">
                  <span>Cumplimiento Metas</span>
                  <span className="font-mono">{item.percentage}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LISTA DE OBJETIVOS ASIGNADOS EN EL SISTEMA */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
          Nómina de Objetivos Vigentes
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Definición de la Actividad</th>
                <th className="p-3">Tiempo para Realizarla</th>
                <th className="p-3">Empleado Asignado</th>
                <th className="p-3">Comentarios</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {objectives.map(obj => (
                <tr key={obj.id} className="hover:bg-slate-50/80 transition duration-150">
                  <td className="p-3 font-bold text-slate-900">{obj.title}</td>
                  <td className="p-3 font-mono text-indigo-700 font-semibold">{obj.target_time}</td>
                  <td className="p-3 text-slate-800 font-medium">{obj.assigned_to_name}</td>
                  <td className="p-3 text-slate-500 italic max-w-xs truncate">{obj.comments}</td>
                  <td className="p-3">{getStatusBadge(obj.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
