import React, { useState, useEffect } from 'react';
import { Target, Plus, CheckCircle2, Clock, MessageSquare, User, TrendingUp, Calendar } from 'lucide-react';
import { API_BASE } from '../config';

export default function AdminObjectivesView({ profiles, activeArea }) {
  const [employeeProgress, setEmployeeProgress] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2026-08-24');
  const [dueDate, setDueDate] = useState('2026-08-31');
  const [comments, setComments] = useState('');

  const [subtask1, setSubtask1] = useState('Paso 1: Revisión de documentación e insumos');
  const [subtask2, setSubtask2] = useState('Paso 2: Validación y cierre formal del entregable');

  const areaProfiles = profiles.filter(
    p => p.id === 'u1' || p.id === 'u2' || p.id === 'u3' || p.full_name.includes('Perfil 1') || p.full_name.includes('Perfil 2') || p.full_name.includes('Perfil 3')
  );

  const fetchObjectivesData = () => {
    fetch(`${API_BASE}/api/objectives?area=${activeArea}`)
      .then(res => res.json())
      .then(data => {
        if (data.progress_per_employee) {
          const sanitizedProgress = data.progress_per_employee
            .filter(item => item.profile.id === 'u1' || item.profile.id === 'u2' || item.profile.id === 'u3' || item.profile.full_name.includes('Perfil 1') || item.profile.full_name.includes('Perfil 2') || item.profile.full_name.includes('Perfil 3'))
            .map(item => {
              const num = item.profile.id === 'u1' ? 1 : item.profile.id === 'u2' ? 2 : 3;
              return {
                ...item,
                profile: {
                  ...item.profile,
                  full_name: `Perfil ${num}`,
                  email: `perfil${num}@mail.com`
                }
              };
            });

          setEmployeeProgress(sanitizedProgress);

          if (sanitizedProgress.length > 0 && !selectedUserId) {
            setSelectedUserId(sanitizedProgress[0].profile.id);
          }
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    setSelectedUserId(null);
    fetchObjectivesData();
  }, [activeArea]);

  const handleCreateSprintObjective = (e) => {
    e.preventDefault();
    if (!title || !selectedUserId || !dueDate) return;

    const subtasksArray = [];
    if (subtask1.trim()) subtasksArray.push({ id: 'st_' + Date.now() + '_1', title: subtask1, completed: false });
    if (subtask2.trim()) subtasksArray.push({ id: 'st_' + Date.now() + '_2', title: subtask2, completed: false });

    fetch(`${API_BASE}/api/objectives`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        start_date: startDate,
        due_date: dueDate,
        comments,
        user_id: selectedUserId,
        area: activeArea,
        subtasks: subtasksArray
      })
    })
      .then(res => res.json())
      .then(() => {
        setTitle('');
        setComments('');
        fetchObjectivesData();
        alert(`¡Sprint asignado exitosamente! Plazo: ${startDate} al ${dueDate}`);
      });
  };

  const selectedEmployeeData = employeeProgress.find(item => item.profile.id === selectedUserId) || employeeProgress[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 capitalize">
              Asignación de Objetivos Estilo Sprint - Sector {activeArea.toUpperCase()}
            </h2>
            <p className="text-xs text-slate-500">
              Definición de metas y plazos de cierre ({areaProfiles.length} Perfiles en el área)
            </p>
          </div>
        </div>

        <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3.5 py-1 rounded-full font-mono uppercase">
          {activeArea} • {areaProfiles.length} Perfiles
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LISTA DE PERFILES DEL SECTOR */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Perfiles del Sector ({areaProfiles.length})
          </div>

          <div className="flex flex-col gap-2">
            {employeeProgress.map(item => {
              const isSelected = item.profile.id === selectedUserId;
              return (
                <div
                  key={item.profile.id}
                  className={`p-3 rounded-xl border transition duration-150 cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-600/10 shadow-sm'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedUserId(item.profile.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                      👤
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.profile.full_name}</div>
                      <div className="text-[10px] text-slate-500 capitalize">
                        {item.profile.role === 'admin' ? 'Admin' : 'Usuario'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-extrabold text-indigo-700 block">
                      {item.completed_count}/{item.total_count}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Sprints OK</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DETALLE Y CREACIÓN DE SPRINT */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {selectedEmployeeData ? (
            <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-400 text-sm font-bold shrink-0">
                    👤
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {selectedEmployeeData.profile.full_name}
                    </h3>
                    <p className="text-xs text-slate-500">{selectedEmployeeData.profile.email}</p>
                  </div>
                </div>

                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1 rounded-full uppercase font-mono">
                  {selectedEmployeeData.profile.default_area}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-indigo-600" /> Avance de Objetivos / Sprints
                  </span>
                  <span className="text-sm font-mono font-extrabold text-indigo-700">
                    {selectedEmployeeData.percentage}% Completado
                  </span>
                </div>

                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 rounded-full"
                    style={{ width: `${selectedEmployeeData.percentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100">
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-indigo-600" /> Configurar Objetivo Sprint para {selectedEmployeeData.profile.full_name}
                </h4>

                <form onSubmit={handleCreateSprintObjective} className="flex flex-col gap-3">
                  <div>
                    <label className="text-[11px] text-slate-600 font-semibold block mb-1">Definición de la Actividad</label>
                    <input
                      type="text"
                      placeholder="ej. Cierre Balance Anual IGJ / Liquidación Quincenal..."
                      className="modern-input w-full text-xs"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold block mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Fecha Inicio
                      </label>
                      <input
                        type="date"
                        className="modern-input w-full text-xs font-mono"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold block mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Fecha Límite
                      </label>
                      <input
                        type="date"
                        className="modern-input w-full text-xs font-mono"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-semibold block mb-1">Subtareas de Control</label>
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        placeholder="Subtarea 1..."
                        className="modern-input w-full text-xs"
                        value={subtask1}
                        onChange={(e) => setSubtask1(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Subtarea 2..."
                        className="modern-input w-full text-xs"
                        value={subtask2}
                        onChange={(e) => setSubtask2(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-semibold block mb-1">Comentarios</label>
                    <textarea
                      placeholder="Instrucciones para el colaborador..."
                      className="modern-input w-full text-xs h-16 resize-none"
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="modern-btn-primary justify-center text-xs py-2 mt-1"
                  >
                    <Plus className="w-4 h-4" /> Asignar Sprint A {selectedEmployeeData.profile.full_name}
                  </button>
                </form>
              </div>

              {/* LISTA DE SPRINT VIGENTES */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Sprints Asignados en Curso ({selectedEmployeeData.all_objectives.length})
                </h4>

                <div className="flex flex-col gap-3">
                  {selectedEmployeeData.all_objectives.length === 0 ? (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-400 italic">
                      No hay sprints registrados para este perfil.
                    </div>
                  ) : (
                    selectedEmployeeData.all_objectives.map(obj => (
                      <div key={obj.id} className="p-3.5 bg-white border border-slate-200 rounded-xl flex flex-col gap-2 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{obj.title}</span>
                          <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold uppercase">
                            {obj.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{obj.comments}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 bg-white border border-slate-200 rounded-xl text-center text-xs text-slate-400">
              Selecciona un perfil de la izquierda para ver su panel de sprints.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
