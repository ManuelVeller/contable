import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, User, Camera, Play, Square } from 'lucide-react';

export default function UserProfileSidebar({ currentUser, onClockRangeSubmit, todayEntry }) {
  const [clockIn, setClockIn] = useState(todayEntry?.clock_in || '');
  const [clockOut, setClockOut] = useState(todayEntry?.clock_out || '');
  const [calculatedHours, setCalculatedHours] = useState(todayEntry?.total_worked_hours || 0);

  const isClockInDone = Boolean(todayEntry?.clock_in);
  const isClockOutDone = Boolean(todayEntry?.clock_out);

  useEffect(() => {
    if (todayEntry?.clock_in) setClockIn(todayEntry.clock_in);
    if (todayEntry?.clock_out) setClockOut(todayEntry.clock_out);
    if (todayEntry?.total_worked_hours) setCalculatedHours(todayEntry.total_worked_hours);
  }, [todayEntry]);

  // Función para obtener la Hora Actual en Argentina (HH:mm)
  const getArgentinaTime = () => {
    try {
      return new Date().toLocaleTimeString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch (e) {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    }
  };

  // 1. INICIO DE DÍA (Registra automáticamente la hora)
  const handleStartDay = (e) => {
    e.preventDefault();
    const currentTime = getArgentinaTime();
    setClockIn(currentTime);
    onClockRangeSubmit({
      clock_in: currentTime,
      clock_out: null,
      clock_in_logged_at: `${currentTime} hs`
    });
  };

  // 2. FIN DE DÍA (Registra automáticamente la hora)
  const handleEndDay = (e) => {
    e.preventDefault();
    const currentTime = getArgentinaTime();
    setClockOut(currentTime);

    onClockRangeSubmit({
      clock_in: clockIn.substring(0, 5),
      clock_out: currentTime,
      clock_out_logged_at: `${currentTime} hs`
    });
  };

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  };

  return (
    <aside className="w-full lg:w-[310px] shrink-0 flex flex-col gap-4 sm:gap-5">
      {/* TARJETA DE PERFIL CON MARCO SVG */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600"></div>

        <div className="relative group cursor-pointer mt-2 mb-3">
          <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-400 shadow-inner overflow-hidden">
            <User className="w-10 h-10 text-slate-400" />
          </div>
          <div className="absolute inset-0 bg-slate-900/40 rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
            <Camera className="w-5 h-5" />
          </div>
        </div>

        <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
          {currentUser.full_name}
        </h2>

        <span className={`text-[10px] uppercase font-bold font-mono px-2.5 py-0.5 rounded-full border mt-1.5 ${getRoleBadgeClass(currentUser.role)}`}>
          {currentUser.role === 'admin' ? 'PERFIL ADMINISTRADOR' : 'PERFIL COLABORADOR'}
        </span>

        <p className="text-xs text-slate-500 mt-2 line-clamp-2 px-1">
          {currentUser.notes || 'Espacio preparado para asignaciones del estudio contable'}
        </p>

        <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 text-left">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase block">Área Sector</span>
            <span className="text-xs font-bold text-slate-800 capitalize">{currentUser.default_area}</span>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase block">Email</span>
            <span className="text-xs font-medium text-slate-600 truncate block">{currentUser.email.split('@')[0]}</span>
          </div>
        </div>
      </div>

      {/* FICHADOR DE JORNADA */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Fichador de Jornada</h3>
          </div>

          <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full uppercase border ${
            isClockOutDone
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : isClockInDone
              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}>
            {isClockOutDone ? 'Jornada Finalizada' : isClockInDone ? 'En Curso' : 'Sin Iniciar'}
          </span>
        </div>

        {/* 1. HORARIO DE INGRESO */}
        <div className={`p-3.5 rounded-xl border transition ${
          isClockInDone ? 'bg-emerald-50/40 border-emerald-200' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex justify-between items-center mb-1">
            <label className="text-[11px] font-bold text-slate-700 block">
              1. Horario de Ingreso
            </label>
            {isClockInDone && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.2 rounded font-mono">
                Fichado ✓
              </span>
            )}
          </div>

          {isClockInDone ? (
            <div className="bg-white p-2.5 rounded-lg border border-emerald-200/80 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">Ingreso:</span>
              <span className="text-xs font-mono font-extrabold text-emerald-900">
                {todayEntry.clock_in} hs
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] text-slate-500 leading-snug">
                Presioná para registrar tu ingreso del día.
              </p>
              <button
                type="button"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
                onClick={handleStartDay}
              >
                <Play className="w-4 h-4 fill-current" /> Inicio de Día (Fichar Ingreso)
              </button>
            </div>
          )}
        </div>

        {/* 2. HORARIO DE EGRESO */}
        <div className={`p-3.5 rounded-xl border transition ${
          !isClockInDone
            ? 'bg-slate-100/50 border-slate-200 opacity-60'
            : isClockOutDone
            ? 'bg-emerald-50/40 border-emerald-200'
            : 'bg-indigo-50/40 border-indigo-200'
        }`}>
          <div className="flex justify-between items-center mb-1">
            <label className="text-[11px] font-bold text-slate-700 block">
              2. Horario de Egreso
            </label>
            {!isClockInDone ? (
              <span className="text-[9px] font-bold text-slate-400 bg-slate-200/80 px-1.5 py-0.2 rounded">
                Bloqueado
              </span>
            ) : isClockOutDone ? (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.2 rounded font-mono">
                Fichado ✓
              </span>
            ) : null}
          </div>

          {!isClockInDone ? (
            <p className="text-[10px] text-slate-400 italic">
              Debés fichar tu Inicio de Día para habilitar el cierre de jornada.
            </p>
          ) : isClockOutDone ? (
            <div className="bg-white p-2.5 rounded-lg border border-emerald-200/80 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">Egreso:</span>
              <span className="text-xs font-mono font-extrabold text-emerald-900">
                {todayEntry.clock_out} hs
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] text-indigo-800 font-medium leading-snug">
                Presioná al finalizar tu trabajo para registrar el cierre.
              </p>
              <button
                type="button"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition cursor-pointer"
                onClick={handleEndDay}
              >
                <Square className="w-4 h-4 fill-current" /> Fin de Día (Fichar Egreso)
              </button>
            </div>
          )}
        </div>

        {/* CÁLCULO DE HORAS TOTALES */}
        {isClockOutDone && (
          <div className="bg-indigo-50/80 border border-indigo-100 rounded-xl p-3 text-center">
            <span className="text-[10px] uppercase font-bold text-indigo-600 block tracking-wider">Total Fichado Hoy</span>
            <span className="text-2xl font-black text-indigo-900 font-mono tracking-tight">{calculatedHours} hs</span>
            <span className="text-[10px] text-indigo-700 font-medium block">Guardado en Informe Mensual</span>
          </div>
        )}
      </div>
    </aside>
  );
}
