import React, { useState, useRef, useEffect } from 'react';
import { User, ShieldCheck, ChevronDown, Check } from 'lucide-react';

export default function CustomUserSelector({ currentUser, setCurrentUser, profiles }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectableProfiles = profiles.filter(
    p => p.id === 'u1' || p.id === 'u2' || p.id === 'u3' || p.full_name.includes('Perfil 1') || p.full_name.includes('Perfil 2') || p.full_name.includes('Perfil 3')
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="flex items-center gap-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl px-3 py-1.5 transition duration-150 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-7 h-7 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 font-bold shrink-0">
          <User className="w-4 h-4 text-slate-400" />
        </div>
        <div className="text-left hidden md:block">
          <div className="text-xs font-bold text-slate-900 leading-tight">{currentUser.full_name}</div>
          <div className="text-[10px] text-slate-400 font-mono uppercase">
            {currentUser.role === 'admin' ? 'Perfil Admin' : 'Perfil Usuario'}
          </div>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden py-1">
          <div className="px-3 py-2 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400">
            Cambiar Perfil de Acceso (2 Perfiles)
          </div>

          {selectableProfiles.map(profile => {
            const isSelected = profile.id === currentUser.id;
            return (
              <button
                key={profile.id}
                type="button"
                className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition duration-150 cursor-pointer ${
                  isSelected ? 'bg-indigo-50/80 font-bold text-slate-900' : 'hover:bg-slate-50 text-slate-700 font-medium'
                }`}
                onClick={() => {
                  setCurrentUser(profile);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 font-bold shrink-0">
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 leading-tight">{profile.full_name}</div>
                    <div className="text-[10px] text-slate-400 capitalize">
                      {profile.role === 'admin' ? '🛡️ Administrador' : '👤 Colaborador'}
                    </div>
                  </div>
                </div>

                {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
