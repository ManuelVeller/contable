import React, { useState, useEffect } from 'react';
import { Target, Clock, MessageSquare, CheckCircle2, ArrowRight, CheckSquare, Square } from 'lucide-react';

export default function UserObjectivesKanban({ currentUser }) {
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch ONLY objectives assigned to currentUser.id
  const fetchUserObjectives = () => {
    setLoading(true);
    fetch(`/api/objectives?user_id=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.objectives) setObjectives(data.objectives);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUserObjectives();
  }, [currentUser.id]);

  const handleUpdateStatus = (objectiveId, newStatus) => {
    fetch(`/api/objectives/${objectiveId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then(res => res.json())
      .then(() => fetchUserObjectives());
  };

  // Toggle sub-activity checkbox
  const handleToggleSubtask = (objectiveId, subtaskId, currentCompleted) => {
    fetch(`/api/objectives/${objectiveId}/subtasks/${subtaskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !currentCompleted })
    })
      .then(res => res.json())
      .then(() => fetchUserObjectives());
  };

  const pendingObjs = objectives.filter(o => o.status === 'pendiente');
  const inProgressObjs = objectives.filter(o => o.status === 'en_proceso');
  const completedObjs = objectives.filter(o => o.status === 'completado');

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm flex flex-col gap-6">
      {/* HEADER DE MIS OBJETIVOS (EXCLUSIVO PARA EL USUARIO CONECTADO) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <img
            src={currentUser.avatar_url}
            alt={currentUser.full_name}
            className="w-11 h-11 rounded-full border-2 border-indigo-100 object-cover shrink-0"
          />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Mis Objetivos & Desafíos ({currentUser.full_name})
            </h2>
            <p className="text-xs text-slate-500">
              Visualizá únicamente los objetivos asignados por tu Administrador e informá el progreso de tus sub-actividades
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1 rounded-full font-mono">
            {completedObjs.length} de {objectives.length} Logrados
          </span>
        </div>
      </div>

      {/* MINI KANBAN DE OBJETIVOS (PENDIENTES, EN PROCESO, COMPLETADOS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* COLUMNA 1: PENDIENTES */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              Pendientes ({pendingObjs.length})
            </span>
          </div>

          {pendingObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              No tienes objetivos pendientes.
            </div>
          ) : (
            pendingObjs.map(obj => (
              <ObjectiveCard
                key={obj.id}
                obj={obj}
                onUpdateStatus={handleUpdateStatus}
                onToggleSubtask={handleToggleSubtask}
              />
            ))
          )}
        </div>

        {/* COLUMNA 2: EN PROCESO */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block"></span>
              En Proceso ({inProgressObjs.length})
            </span>
          </div>

          {inProgressObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              No tienes objetivos en proceso.
            </div>
          ) : (
            inProgressObjs.map(obj => (
              <ObjectiveCard
                key={obj.id}
                obj={obj}
                onUpdateStatus={handleUpdateStatus}
                onToggleSubtask={handleToggleSubtask}
              />
            ))
          )}
        </div>

        {/* COLUMNA 3: COMPLETADOS */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              Logrados ({completedObjs.length})
            </span>
          </div>

          {completedObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              Aún no tienes objetivos logrados.
            </div>
          ) : (
            completedObjs.map(obj => (
              <ObjectiveCard
                key={obj.id}
                obj={obj}
                onUpdateStatus={handleUpdateStatus}
                onToggleSubtask={handleToggleSubtask}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// COMPONENTE TARJETA DE OBJETIVO CON PANEL DE SUB-ACTIVIDADES
function ObjectiveCard({ obj, onUpdateStatus, onToggleSubtask }) {
  const completedSubtasksCount = obj.subtasks ? obj.subtasks.filter(s => s.completed).length : 0;
  const totalSubtasksCount = obj.subtasks ? obj.subtasks.length : 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3 shadow-sm hover:shadow transition duration-150">
      <div className="flex items-start justify-between gap-2">
        <h4 className={`text-xs font-bold leading-snug ${obj.status === 'completado' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
          {obj.title}
        </h4>
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 ${
          obj.status === 'completado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
        }`}>
          {obj.area}
        </span>
      </div>

      {/* BADGE TIEMPO ESTIMADO */}
      <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-indigo-700 bg-indigo-50/80 px-2.5 py-1 rounded-md border border-indigo-100">
        <Clock className="w-3 h-3 shrink-0 text-indigo-600" />
        <span>⏱️ {obj.target_time}</span>
      </div>

      {/* COMENTARIOS DEL ADMIN */}
      {obj.comments && (
        <div className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-start gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>💬 {obj.comments}</span>
        </div>
      )}

      {/* PANEL DE SUB-ACTIVIDADES INTERACTIVAS (CHECKLIST DEL COLABORADOR) */}
      {obj.subtasks && obj.subtasks.length > 0 && (
        <div className="bg-slate-50/90 p-3 rounded-lg border border-slate-200/80 flex flex-col gap-2 mt-1">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <span>Sub-Actividades del Objetivo</span>
            <span className="font-mono text-indigo-600">{completedSubtasksCount}/{totalSubtasksCount}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            {obj.subtasks.map(st => (
              <button
                key={st.id}
                type="button"
                className="flex items-start gap-2 text-left text-xs text-slate-700 hover:text-slate-900 cursor-pointer group"
                onClick={() => onToggleSubtask(obj.id, st.id, st.completed)}
              >
                {st.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-0.5 transition" />
                )}
                <span className={st.completed ? 'line-through text-slate-400 font-normal' : 'font-semibold text-slate-800'}>
                  {st.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BOTONES DE CAMBIO DE ESTADO EN EL MINI KANBAN */}
      <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-1">
        {obj.status !== 'pendiente' && (
          <button
            type="button"
            className="text-[10px] text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
            onClick={() => onUpdateStatus(obj.id, 'pendiente')}
          >
            ← Pendiente
          </button>
        )}

        {obj.status === 'pendiente' && (
          <button
            type="button"
            className="text-[11px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-md transition flex items-center gap-1 cursor-pointer ml-auto"
            onClick={() => onUpdateStatus(obj.id, 'en_proceso')}
          >
            Iniciar <ArrowRight className="w-3 h-3" />
          </button>
        )}

        {obj.status === 'en_proceso' && (
          <button
            type="button"
            className="text-[11px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-md border border-emerald-200 transition flex items-center gap-1 cursor-pointer ml-auto"
            onClick={() => onUpdateStatus(obj.id, 'completado')}
          >
            Marcar Completado ✓
          </button>
        )}
      </div>
    </div>
  );
}
