import React from 'react';
import { Layers, Clock, Users, CheckSquare, Calendar, ShieldCheck, Target } from 'lucide-react';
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

  const isAdmin = currentUser.role === 'admin';

  return (
    <header className="h-[60px] bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 px-6 flex items-center justify-between shadow-sm">
      {/* Izquierda: Logo y Selector de Área Estilizado */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 font-extrabold text-slate-900 tracking-tight text-base">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-xs text-white shadow-md shadow-indigo-600/20">
            C
          </div>
          <span className="tracking-wide">Contable</span>
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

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

      {/* Centro: Segmented Control Restaurado con todas las secciones */}
      <div className="bg-slate-100 p-1 rounded-xl border border-slate-200/80 flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'hours'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          onClick={() => setActiveSubTab('hours')}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-600" />
          <span>Fichero & Horas</span>
        </button>

        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'kanban'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          onClick={() => setActiveSubTab('kanban')}
        >
          <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
          <span>Kanban & Backlog</span>
        </button>

        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'calendar'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          onClick={() => setActiveSubTab('calendar')}
        >
          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          <span>Turnos & Francos</span>
        </button>

        <button
          type="button"
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
            activeSubTab === 'team'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          onClick={() => setActiveSubTab('team')}
        >
          <Users className="w-3.5 h-3.5 text-indigo-600" />
          <span>Equipo & Notas</span>
        </button>

        {/* Pestaña de Objetivos según Perfil */}
        {!isAdmin ? (
          <button
            type="button"
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
              activeSubTab === 'objectives_user'
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-indigo-600 hover:bg-indigo-50 font-medium'
            }`}
            onClick={() => setActiveSubTab('objectives_user')}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Mis Objetivos</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                activeSubTab === 'objectives_admin'
                  ? 'bg-indigo-600 text-white shadow-sm font-bold'
                  : 'text-indigo-600 hover:bg-indigo-50 font-medium'
              }`}
              onClick={() => setActiveSubTab('objectives_admin')}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Objetivos (Sprint)</span>
            </button>

            <button
              type="button"
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                activeSubTab === 'admin'
                  ? 'bg-rose-600 text-white shadow-sm font-bold'
                  : 'text-rose-600 hover:bg-rose-50 font-medium'
              }`}
              onClick={() => setActiveSubTab('admin')}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Panel Admin (13)</span>
            </button>
          </>
        )}
      </div>

      {/* Derecha: Custom User Selector (Perfil Admin vs Perfil Usuario) */}
      <CustomUserSelector
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />
    </header>
  );
}
