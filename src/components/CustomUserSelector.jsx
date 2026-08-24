import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomUserSelector({ currentUser, setCurrentUser, profiles }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'socio':
      case 'admin':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'rrhh':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="flex items-center gap-2.5 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm rounded-full py-1 px-3 transition duration-150 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <img
          src={currentUser.avatar_url}
          alt={currentUser.full_name}
          className="w-7 h-7 rounded-full border border-slate-200 object-cover shrink-0"
        />
        <div className="text-left hidden sm:block">
          <div className="text-xs font-bold text-slate-800 leading-none mb-0.5">
            {currentUser.full_name}
          </div>
          <span className={`text-[9px] uppercase font-bold font-mono px-1.5 py-0.2 rounded border ${getRoleBadgeClass(currentUser.role)} inline-block`}>
            {currentUser.role}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Cambiar Usuario Demo</div>
            <div className="text-xs text-slate-600">Prueba de roles y permisos</div>
          </div>

          <div className="flex flex-col gap-0.5">
            {profiles.map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition duration-150 ${
                  p.id === currentUser.id ? 'bg-indigo-50 text-indigo-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
                }`}
                onClick={() => {
                  setCurrentUser(p);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={p.avatar_url}
                    alt={p.full_name}
                    className="w-7 h-7 rounded-full border border-slate-200 object-cover shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">{p.full_name}</div>
                    <div className="text-[10px] text-slate-500 capitalize">{p.role}</div>
                  </div>
                </div>
                {p.id === currentUser.id && (
                  <Check className="w-4 h-4 text-indigo-600" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
