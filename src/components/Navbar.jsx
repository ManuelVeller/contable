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

      {/* Centro: Segmented Control según Perfil Activo */}
      <div className="bg-slate-100 p-1 rounded-xl border border-slate-200/80 flex items-center gap-1">
        {!isAdmin ? (
          /* VISTA EXCLUSIVA PERFIL USUARIO: "MIS OBJETIVOS" */
          <button
            type="button"
            className="bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-extrabold flex items-center gap-1.5 text-xs px-4 py-1.5 rounded-lg cursor-default"
          >
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Mis Objetivos</span>
          </button>
        ) : (
          /* VISTA EXCLUSIVA PERFIL ADMIN: "OBJETIVOS DEL SECTOR (SPRINT)" */
          <button
            type="button"
            className="bg-rose-600 text-white shadow-sm font-extrabold flex items-center gap-1.5 text-xs px-4 py-1.5 rounded-lg cursor-default"
          >
            <Target className="w-4 h-4 text-white" />
            <span>Objetivos del Sector (Sprint)</span>
          </button>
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
