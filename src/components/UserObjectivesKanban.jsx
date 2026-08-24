import React, { useState, useEffect } from 'react';
import { Target, Clock, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';

export default function UserObjectivesKanban({ currentUser }) {
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const pendingObjs = objectives.filter(o => o.status === 'pendiente');
  const inProgressObjs = objectives.filter(o => o.status === 'en_proceso');
  const completedObjs = objectives.filter(o => o.status === 'completado');

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm flex flex-col gap-6">
      {/* Header Mis Objetivos */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-600">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Mis Objetivos & Metas Asignadas</h2>
            <p className="text-xs text-slate-500">
              Mini Kanban de objetivos para informar en tiempo real a la administración sobre tus avances
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1 rounded-full font-mono">
            {completedObjs.length} de {objectives.length} Completados
          </span>
        </div>
      </div>

      {/* MINI KANBAN DE OBJETIVOS (PENDIENTE, EN PROCESO, COMPLETADO) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Columna 1: Pendiente */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              Pendientes
            </span>
            <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded font-mono text-[10px]">
              {pendingObjs.length}
            </span>
          </div>

          {pendingObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              No tienes objetivos pendientes.
            </div>
          ) : (
            pendingObjs.map(obj => (
              <div key={obj.id} className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm hover:shadow transition duration-150">
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{obj.title}</h4>

                <div className="flex items-center gap-1.5 text-[11px] font-mono text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{obj.target_time}</span>
                </div>

                {obj.comments && (
                  <div className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-100 flex items-start gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{obj.comments}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2 border-t border-slate-100 mt-1">
                  <button
                    type="button"
                    className="text-[11px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-md transition duration-150 flex items-center gap-1 cursor-pointer"
                    onClick={() => handleUpdateStatus(obj.id, 'en_proceso')}
                  >
                    Iniciar <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Columna 2: En Proceso */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block"></span>
              En Proceso
            </span>
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-mono text-[10px]">
              {inProgressObjs.length}
            </span>
          </div>

          {inProgressObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              No tienes objetivos en proceso.
            </div>
          ) : (
            inProgressObjs.map(obj => (
              <div key={obj.id} className="bg-white border border-indigo-200/80 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm hover:shadow transition duration-150">
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{obj.title}</h4>

                <div className="flex items-center gap-1.5 text-[11px] font-mono text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{obj.target_time}</span>
                </div>

                {obj.comments && (
                  <div className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-100 flex items-start gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{obj.comments}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2 border-t border-slate-100 mt-1">
                  <button
                    type="button"
                    className="text-[11px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-md border border-emerald-200 transition duration-150 flex items-center gap-1 cursor-pointer"
                    onClick={() => handleUpdateStatus(obj.id, 'completado')}
                  >
                    Completar ✓
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Columna 3: Completado */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              Completado
            </span>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-mono text-[10px]">
              {completedObjs.length}
            </span>
          </div>

          {completedObjs.length === 0 ? (
            <div className="text-xs text-slate-400 italic p-3 text-center bg-white rounded-lg border border-slate-200/60">
              Aún no tienes objetivos completados.
            </div>
          ) : (
            completedObjs.map(obj => (
              <div key={obj.id} className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col gap-2.5 opacity-80 shadow-sm">
                <div className="flex justify-between items-start">
                  <h4 className="text-xs font-bold text-slate-400 line-through leading-snug">{obj.title}</h4>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded">OK</span>
                </div>

                <div className="text-[11px] font-mono text-emerald-600 font-semibold">
                  Cumplido ✓ ({obj.target_time})
                </div>

                {obj.comments && (
                  <div className="text-[11px] text-slate-400 italic bg-slate-50 p-2 rounded border border-slate-100 flex items-start gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{obj.comments}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
