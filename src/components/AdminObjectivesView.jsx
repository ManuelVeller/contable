import React, { useState, useEffect } from 'react';
import { Target, Plus, CheckCircle2, Clock, MessageSquare, User, TrendingUp, Calendar } from 'lucide-react';

export default function AdminObjectivesView({ profiles, activeArea }) {
  const [employeeProgress, setEmployeeProgress] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Form State for Sprint Objectives (Fecha de Inicio & Fecha de Cierre)
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2026-08-24');
  const [dueDate, setDueDate] = useState('2026-08-31');
  const [comments, setComments] = useState('');

  // Subtask inputs
  const [subtask1, setSubtask1] = useState('Paso 1: Revisión de documentación e insumos');
  const [subtask2, setSubtask2] = useState('Paso 2: Validación y cierre formal del entregable');

  // Filter profiles STRICTLY by activeArea (4 for Impositiva, 4 for Laboral, 5 for Contable)
  const areaProfiles = profiles.filter(p => p.default_area === activeArea);

  const fetchObjectivesData = () => {
    fetch(`/api/objectives?area=${activeArea}`)
      .then(res => res.json())
      .then(data => {
        if (data.progress_per_employee) {
          const filteredProgress = data.progress_per_employee.filter(
            item => item.profile.default_area === activeArea
          );
          setEmployeeProgress(filteredProgress);

          if (filteredProgress.length > 0 && !selectedUserId) {
            setSelectedUserId(filteredProgress[0].profile.id);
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

    fetch('/api/objectives', {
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
      {/* HEADER DE OBJETIVOS SPRINT DEL ÁREA */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 capitalize">
              Asignación de Objetivos Estilo Sprint - Sector {activeArea.toUpperCase()}
            </h2>
            <p className="text-xs text-slate-500">
              Definición de metas, plazo con fecha de inicio y fecha de cierre ({areaProfiles.length} Colaboradores en el área)
            </p>
          </div>
        </div>

        <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3.5 py-1 rounded-full font-mono uppercase">
          {activeArea} • {areaProfiles.length} Colaboradores
        </span>
      </div>

      {/* CONTENEDOR PRINCIPAL: SELECCIÓN INDIVIDUAL Y FORMULARIO DE SPRINT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA: LISTA DE EMPLEADOS DEL ÁREA */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Colaboradores del Sector ({areaProfiles.length})
          </div>

          <div className="flex flex-col gap-2">
            {employeeProgress.map(item => {
              const isSelected = item.profile.id === selectedUserId;
              return (
                <div
                  key={item.profile.id}
                  className={`p-3.5 rounded-xl border transition duration-150 cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-600/10 shadow-sm'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedUserId(item.profile.id)}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.profile.avatar_url}
                      alt={item.profile.full_name}
                      className="w-10 h-10 rounded-full border border-slate-200 object-cover shrink-0"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.profile.full_name}</div>
                      <div className="text-[11px] text-slate-500 capitalize">{item.profile.role}</div>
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

        {/* COLUMNA DERECHA: FICHA INDIVIDUAL CON CREADOR DE SPRINT */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {selectedEmployeeData ? (
            <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm flex flex-col gap-5">
              {/* DATOS DEL COLABORADOR */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedEmployeeData.profile.avatar_url}
                    alt={selectedEmployeeData.profile.full_name}
                    className="w-12 h-12 rounded-full border-2 border-indigo-100 object-cover shrink-0"
                  />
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

              {/* LÍNEA DE LLENADO DE BARRA DE OBJETIVOS / SPRINTS */}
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

                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-medium">
                  <span>Logrados: <strong className="text-emerald-600 font-bold">{selectedEmployeeData.completed_count}</strong></span>
                  <span>En Proceso: <strong className="text-indigo-600 font-bold">{selectedEmployeeData.in_progress_count}</strong></span>
                  <span>Faltantes: <strong className="text-amber-600 font-bold">{selectedEmployeeData.pending_count}</strong></span>
                </div>
              </div>

              {/* FORMULARIO ADMIN: ASIGNAR OBJETIVO CON PLAZOS ESTILO SPRINT */}
              <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100 mt-1">
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-indigo-600" /> Configurar Nuevo Objetivo estilo Sprint para {selectedEmployeeData.profile.full_name.split(' ')[0]}
                </h4>

                <form onSubmit={handleCreateSprintObjective} className="flex flex-col gap-3">
                  <div>
                    <label className="text-[11px] text-slate-600 font-semibold block mb-1">Definición de la Actividad (Objetivo)</label>
                    <input
                      type="text"
                      placeholder="ej. Cierre Balance Anual IGJ / Liquidación Quincenal..."
                      className="modern-input w-full text-xs"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  {/* SELECCIÓN DE FECHAS ESTILO SPRINT */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold block mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Fecha de Inicio
                      </label>
                      <input
                        type="date"
                        className="modern-input w-full text-xs font-mono font-bold"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold block mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Fecha de Cierre (Seleccione día)
                      </label>
                      <input
                        type="date"
                        className="modern-input w-full text-xs font-mono font-bold"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-semibold block mb-1">Comentarios e Instrucciones del Admin</label>
                    <input
                      type="text"
                      placeholder="Indicaciones adicionales sobre los requerimientos..."
                      className="modern-input w-full text-xs"
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                    />
                  </div>

                  {/* Sub-actividades iniciales */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[10px] text-slate-400 font-medium block mb-1">Sub-Actividad 1</label>
                      <input
                        type="text"
                        className="modern-input w-full text-xs"
                        value={subtask1}
                        onChange={(e) => setSubtask1(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-medium block mb-1">Sub-Actividad 2</label>
                      <input
                        type="text"
                        className="modern-input w-full text-xs"
                        value={subtask2}
                        onChange={(e) => setSubtask2(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end mt-1">
                    <button type="submit" className="modern-btn-primary py-2 px-5 text-xs">
                      <Plus className="w-4 h-4" /> Asignar Objetivo Sprint
                    </button>
                  </div>
                </form>
              </div>

              {/* LISTA Y DETALLE DE SPRINTS ASIGNADOS */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                  Objetivos Asignados en Sprint ({selectedEmployeeData.all_objectives.length})
                </h4>

                <div className="flex flex-col gap-3">
                  {selectedEmployeeData.all_objectives.length === 0 ? (
                    <div className="text-xs text-slate-400 italic p-3 text-center bg-slate-50 rounded-lg">
                      No hay objetivos Sprint registrados para este colaborador.
                    </div>
                  ) : (
                    selectedEmployeeData.all_objectives.map(obj => (
                      <div
                        key={obj.id}
                        className={`p-4 rounded-xl border transition ${
                          obj.status === 'completado'
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : obj.status === 'en_proceso'
                            ? 'bg-indigo-50/50 border-indigo-200'
                            : 'bg-amber-50/50 border-amber-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h5 className="text-xs font-bold text-slate-900">{obj.title}</h5>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            obj.status === 'completado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : obj.status === 'en_proceso'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {obj.status === 'completado' ? 'Logrado ✓' : obj.status === 'en_proceso' ? 'En Proceso' : 'Pendiente'}
                          </span>
                        </div>

                        {/* RANGO DE FECHAS SPRINT */}
                        <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-indigo-700 mb-2">
                          <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Plazo Sprint: {obj.start_date || '2026-08-24'} ➔ {obj.due_date || '2026-08-31'}</span>
                        </div>

                        {obj.comments && (
                          <div className="text-[11px] text-slate-600 italic bg-white p-2 rounded-md border border-slate-200/60 mb-2">
                            💬 {obj.comments}
                          </div>
                        )}

                        {/* SUB-ACTIVIDADES DE ESTE SPRINT */}
                        {obj.subtasks && obj.subtasks.length > 0 && (
                          <div className="bg-white/90 p-2.5 rounded-lg border border-slate-200/60 flex flex-col gap-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Avances del Sprint:</span>
                            {obj.subtasks.map(st => (
                              <div key={st.id} className="flex items-center gap-2 text-[11px]">
                                <span className={st.completed ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                                  {st.completed ? '✓' : '○'}
                                </span>
                                <span className={st.completed ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}>
                                  {st.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-xl p-8 text-center text-slate-400 text-xs italic">
              Seleccione un colaborador para configurar sus objetivos estilo Sprint.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
