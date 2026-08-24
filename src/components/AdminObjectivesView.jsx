import React, { useState, useEffect } from 'react';
import { Target, Plus, CheckCircle2, Clock, MessageSquare, User, TrendingUp, ChevronRight, CheckSquare, ListFilter } from 'lucide-react';

export default function AdminObjectivesView({ profiles, activeArea }) {
  const [employeeProgress, setEmployeeProgress] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Form State for creating new objective specifically for the selected person
  const [title, setTitle] = useState('');
  const [targetTime, setTargetTime] = useState('8 horas estipuladas / Límite 30/08');
  const [comments, setComments] = useState('');

  // Subtasks inputs
  const [subtask1, setSubtask1] = useState('Paso 1: Revisión y preparación de antecedentes');
  const [subtask2, setSubtask2] = useState('Paso 2: Ejecución de la tarea y validación final');

  // Filter profiles STRICTLY by activeArea (4 for Impositiva, 4 for Laboral, 5 for Contable)
  const areaProfiles = profiles.filter(p => p.default_area === activeArea);

  const fetchObjectivesData = () => {
    fetch(`/api/objectives?area=${activeArea}`)
      .then(res => res.json())
      .then(data => {
        if (data.progress_per_employee) {
          // Filter progress ONLY for employees belonging to the activeArea
          const filteredProgress = data.progress_per_employee.filter(
            item => item.profile.default_area === activeArea
          );
          setEmployeeProgress(filteredProgress);

          // Default selected user to first employee in the filtered list
          if (filteredProgress.length > 0 && !selectedUserId) {
            setSelectedUserId(filteredProgress[0].profile.id);
          }
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    setSelectedUserId(null); // Reset selection when area changes
    fetchObjectivesData();
  }, [activeArea]);

  const handleCreateObjectiveForUser = (e) => {
    e.preventDefault();
    if (!title || !selectedUserId) return;

    const subtasksArray = [];
    if (subtask1.trim()) subtasksArray.push({ id: 'st_' + Date.now() + '_1', title: subtask1, completed: false });
    if (subtask2.trim()) subtasksArray.push({ id: 'st_' + Date.now() + '_2', title: subtask2, completed: false });

    fetch('/api/objectives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        target_time: targetTime,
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
        alert('¡Desafío / Objetivo asignado exitosamente al colaborador!');
      });
  };

  const selectedEmployeeData = employeeProgress.find(item => item.profile.id === selectedUserId) || employeeProgress[0];

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER FILTRADO STRICTAMENTE POR ÁREA */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 border border-rose-100">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 capitalize">
              Gestión de Objetivos de {activeArea} (Perfil Admin)
            </h2>
            <p className="text-xs text-slate-500">
              Personal perteneciente exclusivamente al sector {activeArea.toUpperCase()} ({areaProfiles.length} Colaboradores)
            </p>
          </div>
        </div>

        <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3.5 py-1 rounded-full uppercase font-mono">
          {areaProfiles.length} Personas en {activeArea}
        </span>
      </div>

      {/* PANEL DE SELECCIÓN DE PERSONAS DEL ÁREA (VISUALIZACIÓN APARTE POR INDIVIDUO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA: LISTA DE PERSONAS DE ESTA ÁREA */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Colaboradores de {activeArea} ({areaProfiles.length})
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
                    <span className="text-[10px] text-slate-400 font-medium">Objetivos</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLUMNA DERECHA: FICHA DETALLADA INDIVIDUAL DE LA PERSONA SELECCIONADA */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {selectedEmployeeData ? (
            <>
              {/* FICHA INDIVIDUAL CON LÍNEA DE LLENADO DE BARRA */}
              <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm flex flex-col gap-4">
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

                {/* LÍNEA DE LLENADO DE BARRA: PORCENTAJE DE OBJETIVOS CUMPLIDOS */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-indigo-600" /> Línea de Llenado de Objetivos Logrados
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
                    <span>Faltantes/Pendientes: <strong className="text-amber-600 font-bold">{selectedEmployeeData.pending_count}</strong></span>
                  </div>
                </div>

                {/* FORMULARIO DE CARGA DE OBJETIVOS EXCLUSIVO ADMIN */}
                <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 mt-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" /> Asignar Nuevo Desafío a {selectedEmployeeData.profile.full_name.split(' ')[0]}
                  </h4>

                  <form onSubmit={handleCreateObjectiveForUser} className="flex flex-col gap-3">
                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-1">Definición de la Actividad</label>
                      <input
                        type="text"
                        placeholder="ej. Cierre de Libro Inventarios / Liquidación IVA..."
                        className="modern-input w-full text-xs"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Tiempo para Realizarla</label>
                        <input
                          type="text"
                          placeholder="ej. 8 horas estipuladas / Límite 30/08"
                          className="modern-input w-full text-xs font-mono"
                          value={targetTime}
                          onChange={(e) => setTargetTime(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Comentarios e Instrucciones</label>
                        <input
                          type="text"
                          placeholder="Comentarios adicionales del administrador..."
                          className="modern-input w-full text-xs"
                          value={comments}
                          onChange={(e) => setComments(e.target.value)}
                        />
                      </div>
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
                        <Plus className="w-4 h-4" /> Asignar Desafío
                      </button>
                    </div>
                  </form>
                </div>

                {/* DESGLOSE DETALLADO DE OBJETIVOS ASIGNADOS, LOGRADOS Y FALTANTES */}
                <div className="mt-2 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                    Detalle de Objetivos Asignados ({selectedEmployeeData.all_objectives.length})
                  </h4>

                  <div className="flex flex-col gap-3">
                    {selectedEmployeeData.all_objectives.length === 0 ? (
                      <div className="text-xs text-slate-400 italic p-3 text-center bg-slate-50 rounded-lg">
                        Este colaborador no tiene objetivos asignados en esta área aún.
                      </div>
                    ) : (
                      selectedEmployeeData.all_objectives.map(obj => (
                        <div
                          key={obj.id}
                          className={`p-3.5 rounded-xl border transition ${
                            obj.status === 'completado'
                              ? 'bg-emerald-50/40 border-emerald-200'
                              : obj.status === 'en_proceso'
                              ? 'bg-indigo-50/40 border-indigo-200'
                              : 'bg-amber-50/40 border-amber-200'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <h5 className="text-xs font-bold text-slate-900">{obj.title}</h5>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              obj.status === 'completado'
                                ? 'bg-emerald-100 text-emerald-800'
                                : obj.status === 'en_proceso'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {obj.status === 'completado' ? 'Logrado ✓' : obj.status === 'en_proceso' ? 'En Proceso' : 'Faltante'}
                            </span>
                          </div>

                          <div className="text-[11px] font-mono font-semibold text-indigo-700 mb-2">
                            ⏱️ Tiempo: {obj.target_time}
                          </div>

                          {obj.comments && (
                            <div className="text-[11px] text-slate-500 italic bg-white p-2 rounded border border-slate-200/60 mb-2">
                              💬 {obj.comments}
                            </div>
                          )}

                          {/* SUB-ACTIVIDADES DE ESTE OBJETIVO */}
                          {obj.subtasks && obj.subtasks.length > 0 && (
                            <div className="bg-white/80 p-2.5 rounded-lg border border-slate-200/60 flex flex-col gap-1 mt-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Sub-Actividades:</span>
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
            </>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-xl p-8 text-center text-slate-400 text-xs italic">
              Selecciona un colaborador del panel izquierdo para gestionar sus objetivos.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
