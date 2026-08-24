import React from 'react';
import { Layers, Clock, Users, ShieldCheck, FileCheck, CheckSquare } from 'lucide-react';
import CustomDropdown from './CustomDropdown';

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
    { value: 'impositiva', label: 'Área Impositiva / Fiscal', icon: Layers },
    { value: 'laboral', label: 'Área Laboral / Sueldos', icon: Layers },
    { value: 'contable', label: 'Área Contable / Auditoría', icon: Layers }
  ];

  return (
    <header className="saas-header">
      {/* Brand & Unified Area Selector */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2.5 font-bold text-white tracking-tight text-base">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-xs">
            C
          </div>
          <span>CONTABLE</span>
          <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
            SaaS v2.0
          </span>
        </div>

        <div className="h-5 w-px bg-slate-800"></div>

        {/* Dropdown Selector Unificado de Áreas */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold hidden md:inline">Área Activa:</span>
          <CustomDropdown
            options={areaOptions}
            value={activeArea}
            onChange={(val) => {
              setActiveArea(val);
              // Update URL hash/route dynamically
              window.history.pushState(null, '', `/${val}`);
            }}
            icon={Layers}
          />
        </div>
      </div>

      {/* Navigation Sub-Tabs: Fichero & Horas, Kanban & Backlog, Equipo & Notas */}
      <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            activeSubTab === 'hours' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          onClick={() => setActiveSubTab('hours')}
        >
          <Clock className="w-3.5 h-3.5" /> Fichero & Horas
        </button>

        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            activeSubTab === 'kanban' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          onClick={() => setActiveSubTab('kanban')}
        >
          <CheckSquare className="w-3.5 h-3.5" /> Kanban & Backlog
        </button>

        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            activeSubTab === 'team' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          onClick={() => setActiveSubTab('team')}
        >
          <Users className="w-3.5 h-3.5" /> Equipo & Notas
        </button>
      </nav>

      {/* Active User Switcher for Role Demo Testing */}
      <div className="flex items-center gap-2 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
        <select
          className="bg-transparent text-xs text-slate-300 font-semibold focus:outline-none cursor-pointer"
          value={currentUser.id}
          onChange={(e) => {
            const found = profiles.find(p => p.id === e.target.value);
            if (found) setCurrentUser(found);
          }}
        >
          {profiles.map(p => (
            <option key={p.id} value={p.id} className="bg-slate-900 text-white">
              {p.full_name} ({p.role.toUpperCase()})
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}
