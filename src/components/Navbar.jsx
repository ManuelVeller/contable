import React from 'react';
import { Briefcase, Users, Calendar, Clock, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  currentUser,
  setCurrentUser,
  profiles,
  setShowSuggestedModal
}) {
  return (
    <header className="app-header">
      {/* Brand Logo */}
      <div className="brand-logo">
        <Briefcase className="w-6 h-6 text-indigo-400" />
        <span>ESTUDIO CONTABLE</span>
        <span className="brand-badge">SISTEMA 360°</span>
      </div>

      {/* Navigation Tabs (3 Main Areas + Suggested Areas + Panel de Gente) */}
      <nav className="nav-tabs-container">
        <button
          className={`nav-tab-btn ${activeTab === 'impositiva' ? 'active' : ''}`}
          onClick={() => setActiveTab('impositiva')}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block"></span>
          Impositiva / Fiscal
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'laboral' ? 'active' : ''}`}
          onClick={() => setActiveTab('laboral')}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
          Laboral / Sueldos
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'contable' ? 'active' : ''}`}
          onClick={() => setActiveTab('contable')}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
          Contable / Auditoría
        </button>

        {/* Sugerencias de Áreas Adicionales */}
        <button
          className="nav-tab-btn text-amber-400 bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20"
          onClick={() => setShowSuggestedModal(true)}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          + Áreas Sugeridas
        </button>

        {/* Panel Especial de Gestión de Gente (RRHH & Admin) */}
        <button
          className={`nav-tab-btn people-panel-btn ${activeTab === 'gente' ? 'active' : ''}`}
          onClick={() => setActiveTab('gente')}
        >
          <Users className="w-4 h-4" />
          👥 Panel de Gente
          {['admin', 'rrhh'].includes(currentUser.role) ? (
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded font-bold">
              PERMITIDO
            </span>
          ) : (
            <span className="bg-red-500/20 text-red-300 text-[10px] px-1.5 py-0.5 rounded font-bold">
              RESTRINGIDO
            </span>
          )}
        </button>
      </nav>

      {/* Selector de Usuario para Pruebas de Roles */}
      <div className="user-selector-bar">
        <ShieldCheck className="w-4 h-4 text-indigo-400" />
        <span className="text-xs text-slate-400 hidden md:inline">Perfil Activo:</span>
        <select
          className="bg-slate-900 text-xs text-white border border-slate-700 rounded px-2 py-1 focus:outline-none"
          value={currentUser.id}
          onChange={(e) => {
            const found = profiles.find(p => p.id === e.target.value);
            if (found) setCurrentUser(found);
          }}
        >
          {profiles.map(p => (
            <option key={p.id} value={p.id}>
              {p.full_name} ({p.role.toUpperCase()})
            </option>
          ))}
        </select>
        <span className={`role-badge ${currentUser.role}`}>
          {currentUser.role}
        </span>
      </div>
    </header>
  );
}
