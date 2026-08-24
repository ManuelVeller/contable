import React, { useState, useEffect } from 'react';
import { Clock, Play, CheckCircle2, UserCheck, Shield, CalendarCheck } from 'lucide-react';

export default function UserProfileSidebar({ currentUser, onClockRangeSubmit, todayEntry }) {
  // Extract First Name and Last Name
  const nameParts = currentUser.full_name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Form State for Check-In & Check-Out
  const [clockIn, setClockIn] = useState(todayEntry?.clock_in || '08:00');
  const [clockOut, setClockOut] = useState(todayEntry?.clock_out || '16:30');
  const [calculatedHours, setCalculatedHours] = useState(todayEntry?.total_worked_hours || 8.5);

  // Recalculate worked hours whenever clockIn or clockOut changes
  useEffect(() => {
    if (clockIn && clockOut) {
      const [inH, inM] = clockIn.split(':').map(Number);
      const [outH, outM] = clockOut.split(':').map(Number);
      const totalMinutes = (outH * 60 + (outM || 0)) - (inH * 60 + (inM || 0));
      const hours = Math.max(0, Math.round((totalMinutes / 60) * 10) / 10);
      setCalculatedHours(hours);
    }
  }, [clockIn, clockOut]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onClockRangeSubmit({ clock_in: clockIn, clock_out: clockOut });
  };

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  };

  return (
    <aside className="w-full lg:w-[310px] shrink-0 flex flex-col gap-5">
      {/* TARJETA DE PERFIL (A LA IZQUIERDA): Foto, Nombre, Apellido, Rol */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
        {/* Accent Bar Top */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600"></div>

        <img
          src={currentUser.avatar_url}
          alt={currentUser.full_name}
          className="w-20 h-20 rounded-full border-2 border-white shadow-md object-cover mt-2 mb-3"
        />

        <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
          {firstName} {lastName}
        </h2>

        <span className={`text-[10px] uppercase font-bold font-mono px-2.5 py-0.5 rounded-full border mt-1.5 ${getRoleBadgeClass(currentUser.role)}`}>
          {currentUser.role === 'admin' ? 'ADMINISTRADOR' : 'PERFIL USUARIO'}
        </span>

        <p className="text-xs text-slate-500 mt-2 line-clamp-2 px-1">
          {currentUser.notes || 'Colaborador del Estudio Contable'}
        </p>

        {/* Status Pills */}
        <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 text-left">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase block">Área Principal</span>
            <span className="text-xs font-bold text-slate-800 capitalize">{currentUser.default_area}</span>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase block">Email</span>
            <span className="text-xs font-medium text-slate-600 truncate block">{currentUser.email.split('@')[0]}</span>
          </div>
        </div>
      </div>

      {/* BOTÓN / PANEL DE FICHADO (INGRESO Y EGRESO + CÁLCULO DE HORAS) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Fichador de Jornada</h3>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Horario de Ingreso</label>
            <input
              type="time"
              className="modern-input w-full font-mono text-center text-xs font-bold"
              value={clockIn}
              onChange={(e) => setClockIn(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Horario de Egreso</label>
            <input
              type="time"
              className="modern-input w-full font-mono text-center text-xs font-bold"
              value={clockOut}
              onChange={(e) => setClockOut(e.target.value)}
              required
            />
          </div>

          {/* DISPLAY AUTOMÁTICO DE CONTEO DE HORAS TRABAJADAS */}
          <div className="bg-indigo-50/80 border border-indigo-100 rounded-xl p-3 text-center my-1">
            <span className="text-[10px] uppercase font-bold text-indigo-600 block tracking-wider">Cálculo Automático de Horas</span>
            <span className="text-2xl font-black text-indigo-900 font-mono tracking-tight">{calculatedHours} hs</span>
            <span className="text-[11px] text-indigo-700 font-medium block">trabajadas en la jornada</span>
          </div>

          <button
            type="submit"
            className="modern-btn-primary w-full justify-center text-xs py-2.5 shadow-md shadow-indigo-600/20"
          >
            <CheckCircle2 className="w-4 h-4" /> Registrar Fichado
          </button>
        </form>
      </div>
    </aside>
  );
}
