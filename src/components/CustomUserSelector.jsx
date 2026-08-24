import React, { useState, useRef, useEffect } from 'react';
import { User, ShieldCheck, ChevronDown, Check } from 'lucide-react';

export default function CustomUserSelector({ currentUser, setCurrentUser, profiles }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // RESTRICCIÓN SOLICITADA: Para acceder a la app sólo se muestran 2 perfiles principales (1 Admin y 1 Usuario)
  // El resto de los 11 usuarios figuran en la lista del perfil Admin.
  const selectableProfiles = [
    profiles.find(p => p.role === 'admin') || profiles[0],
    profiles.find(p => p.role === 'usuario') || profiles[8] || profiles[1]
  ].filter(Boolean);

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
        <img
          src={currentUser.avatar_url}
          alt={currentUser.full_name}
          className="w-7 h-7 rounded-full border border-slate-300 object-cover shrink-0"
        />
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
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="w-7 h-7 rounded-full border border-slate-200 object-cover shrink-0"
                  />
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
