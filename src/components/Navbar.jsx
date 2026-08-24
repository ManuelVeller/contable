import React from 'react';
import { Layers, Clock, Users, CheckSquare } from 'lucide-react';
import CustomDropdown from './CustomDropdown';
import CustomUserSelector from './CustomUserSelector';

export default function Navbar({
  activeArea,
  setActiveArea,
  activeSubTab,
  setActiveSubTab,
  currentUser,
  setCurrentUser,
  profiles
}) {
  const areaOptions = [
    { value: 'impositiva', label: 'Impositiva / Fiscal', icon: Layers },
    { value: 'laboral', label: 'Laboral / Sueldos', icon: Layers },
    { value: 'contable', label: 'Contable / Auditoría', icon: Layers }
  ];

  return (
    <header className="h-[60px] bg-[#0b0f19] border-b border-slate-800/80 sticky top-0 z-50 px-6 flex items-center justify-between">
      {/* Izquierda: Logo y Selector de Área Estilizado */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2.5 font-bold text-white tracking-tight text-base">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-xs shadow-md shadow-indigo-600/30">
            C
          </div>
          <span className="font-extrabold tracking-wide">Contable</span>
        </div>

        <div className="h-4 w-px bg-slate-800/80 hidden sm:block"></div>

        {/* Selector de Área Estilizado (Sin select nativo) */}
        <div className="flex items-center gap-2">
          <CustomDropdown
            options={areaOptions}
            value={activeArea}
            onChange={(val) => {
              setActiveArea(val);
              window.history.pushState(null, '', `/${val}`);
            }}
            icon={Layers}
          />
        </div>
      </div>

      {/* Centro: Segmented Control Estilo iOS / macOS */}
      <div className="bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 flex items-center gap-1">
        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'hours'
              ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          onClick={() => setActiveSubTab('hours')}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Fichero & Horas</span>
        </button>

        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'kanban'
              ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          onClick={() => setActiveSubTab('kanban')}
        >
          <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
          <span>Kanban & Backlog</span>
        </button>

        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'team'
              ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          onClick={() => setActiveSubTab('team')}
        >
          <Users className="w-3.5 h-3.5 text-indigo-400" />
          <span>Equipo & Notas</span>
        </button>
      </div>

      {/* Derecha: Avatar y Selector de Usuario Personalizado (Sin <select> nativo) */}
      <CustomUserSelector
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />
    </header>
  );
}
