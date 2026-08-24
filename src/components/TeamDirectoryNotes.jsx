import React, { useState } from 'react';
import { Users, FileText, Save, Check, Mail, Briefcase } from 'lucide-react';

export default function TeamDirectoryNotes({ activeArea, profiles, onSaveNotes }) {
  // Local state for notes per member
  const [memberNotes, setMemberNotes] = useState(() => {
    const initial = {};
    profiles.forEach(p => {
      initial[p.id] = p.notes || '';
    });
    return initial;
  });

  const [savedStatus, setSavedStatus] = useState({});

  const handleNotesChange = (userId, text) => {
    setMemberNotes(prev => ({ ...prev, [userId]: text }));
  };

  const handleSave = (userId) => {
    const text = memberNotes[userId] || '';
    onSaveNotes(userId, text);
    setSavedStatus(prev => ({ ...prev, [userId]: true }));
    setTimeout(() => {
      setSavedStatus(prev => ({ ...prev, [userId]: false }));
    }, 2000);
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'socio':
      case 'admin':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'rrhh':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl backdrop-blur-sm flex flex-col gap-6">
      {/* Header Directorio */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 capitalize">
              Directorio de Equipo & Notas: {activeArea}
            </h2>
            <p className="text-xs text-slate-400">
              Espacio dedicado para fichas de colaboradores y anotaciones de desempeño u observaciones
            </p>
          </div>
        </div>

        <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold px-3 py-1 rounded-full">
          {profiles.length} Integrantes
        </span>
      </div>

      {/* Grid de Fichas de Integrantes con Espacio para Notas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {profiles.map((p) => (
          <div key={p.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700/80 transition duration-150">
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={p.avatar_url}
                    alt={p.full_name}
                    className="w-11 h-11 rounded-full border border-slate-700 object-cover shrink-0"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      {p.full_name}
                      <span className={`text-[9px] uppercase font-bold font-mono px-1.5 py-0.2 rounded border ${getRoleBadgeClass(p.role)} inline-block`}>
                        {p.role}
                      </span>
                    </h3>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3 h-3 text-slate-500" /> {p.email}
                    </div>
                    <div className="text-[11px] text-indigo-400 flex items-center gap-1 mt-0.5 capitalize">
                      <Briefcase className="w-3 h-3 text-indigo-500" /> Área Principal: {p.default_area}
                    </div>
                  </div>
                </div>
              </div>

              {/* Área Dedicada de Notas */}
              <div className="mt-3 pt-3 border-t border-slate-800/80">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    Notas / Apuntes sobre {p.full_name.split(' ')[0]}
                  </label>
                  {savedStatus[p.id] && (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Guardado
                    </span>
                  )}
                </div>

                <textarea
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-800/80 text-slate-100 text-xs rounded-lg p-2.5 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition duration-150 resize-none leading-relaxed"
                  placeholder="Escribir notas de seguimiento, observaciones o clientes asignados..."
                  value={memberNotes[p.id] || ''}
                  onChange={(e) => handleNotesChange(p.id, e.target.value)}
                />
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-1.5 px-3 rounded-lg text-xs transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
                onClick={() => handleSave(p.id)}
              >
                <Save className="w-3.5 h-3.5" /> Guardar Notas
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
