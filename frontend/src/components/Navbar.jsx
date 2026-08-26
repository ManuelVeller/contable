import React, { useState, useRef, useEffect } from 'react';
import { Layers, Clock, CheckSquare, Calendar, ShieldCheck, Target, Bell, Check, Menu, X } from 'lucide-react';
import CustomDropdown from './CustomDropdown';
import CustomUserSelector from './CustomUserSelector';
import { API_BASE } from '../config';

export default function Navbar({
  activeArea,
  setActiveArea,
  activeSubTab,
  setActiveSubTab,
  currentUser,
  setCurrentUser,
  profiles
}) {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const notifRef = useRef(null);

  const areaOptions = [
    { value: 'impositiva', label: 'Impositiva / Fiscal', icon: Layers },
    { value: 'laboral', label: 'Laboral / Sueldos', icon: Layers },
    { value: 'contable', label: 'Contable / Auditoría', icon: Layers }
  ];

  const isAdmin = currentUser.role === 'admin';

  const fetchNotifications = () => {
    fetch(`${API_BASE}/api/notifications?user_id=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.notifications) setNotifications(data.notifications);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [currentUser.id]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    fetch(`${API_BASE}/api/notifications/read`, { method: 'POST' })
      .then(res => res.json())
      .then(() => fetchNotifications());
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 px-4 md:px-6 shadow-sm">
      <div className="max-w-[1400px] mx-auto h-[60px] flex items-center justify-between gap-2">
        {/* Izquierda: Logo y Selector de Área */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 tracking-tight text-base">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-xs text-white shadow-md shadow-indigo-600/20">
              C
            </div>
            <span className="tracking-wide hidden sm:inline">Contable</span>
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

        {/* Centro: Navegación Escritorio (Sin "Equipo & Notas") */}
        <nav className="hidden lg:flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 items-center gap-1">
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
        </nav>

        {/* Derecha: Campanita de Notificaciones + User Selector + Hamburguesa Mobile */}
        <div className="flex items-center gap-2">
          {/* Campanita con Badge */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 relative transition cursor-pointer"
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notificaciones"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Desplegable de Notificaciones */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase">Centro de Notificaciones</h4>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer flex items-center gap-1"
                      onClick={handleMarkAllRead}
                    >
                      <Check className="w-3 h-3" /> Marcar todas leídas
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 italic">
                      No hay notificaciones recientes.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-3 text-xs flex flex-col gap-1 transition ${
                          n.read ? 'bg-white opacity-70' : 'bg-indigo-50/40 font-medium'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{n.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-snug">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <CustomUserSelector
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            profiles={profiles}
          />

          {/* Botón Menú Móvil */}
          <button
            type="button"
            className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MENÚ RESPONSIVE MÓVIL */}
      {mobileMenuOpen && (
        <div className="lg:hidden pb-4 pt-2 border-t border-slate-100 flex flex-col gap-2 animate-in fade-in">
          <button
            type="button"
            className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
              activeSubTab === 'hours' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'
            }`}
            onClick={() => { setActiveSubTab('hours'); setMobileMenuOpen(false); }}
          >
            <Clock className="w-4 h-4 text-indigo-600" /> Fichero & Horas
          </button>

          <button
            type="button"
            className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
              activeSubTab === 'kanban' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'
            }`}
            onClick={() => { setActiveSubTab('kanban'); setMobileMenuOpen(false); }}
          >
            <CheckSquare className="w-4 h-4 text-indigo-600" /> Kanban & Backlog
          </button>

          <button
            type="button"
            className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
              activeSubTab === 'calendar' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'
            }`}
            onClick={() => { setActiveSubTab('calendar'); setMobileMenuOpen(false); }}
          >
            <Calendar className="w-4 h-4 text-indigo-600" /> Turnos & Francos
          </button>

          {!isAdmin ? (
            <button
              type="button"
              className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
                activeSubTab === 'objectives_user' ? 'bg-indigo-600 text-white font-bold' : 'text-indigo-600'
              }`}
              onClick={() => { setActiveSubTab('objectives_user'); setMobileMenuOpen(false); }}
            >
              <Target className="w-4 h-4" /> Mis Objetivos
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
                  activeSubTab === 'objectives_admin' ? 'bg-indigo-600 text-white font-bold' : 'text-indigo-600'
                }`}
                onClick={() => { setActiveSubTab('objectives_admin'); setMobileMenuOpen(false); }}
              >
                <Target className="w-4 h-4" /> Objetivos (Sprint)
              </button>

              <button
                type="button"
                className={`w-full text-left text-xs font-semibold p-2.5 rounded-lg flex items-center gap-2 ${
                  activeSubTab === 'admin' ? 'bg-rose-600 text-white font-bold' : 'text-rose-600'
                }`}
                onClick={() => { setActiveSubTab('admin'); setMobileMenuOpen(false); }}
              >
                <ShieldCheck className="w-4 h-4" /> Panel Admin (13)
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
