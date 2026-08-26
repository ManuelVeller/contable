import React, { useState } from 'react';
import { Clock, Plus, Trash2, Calendar, Building2, CheckCircle2, AlertCircle, Play, Square } from 'lucide-react';

export default function TimeLoggerModule({
  tempoData,
  stats,
  onAddLog,
  onDeleteLog,
  selectedDate,
  setSelectedDate,
  activeArea
}) {
  const { logs = [], clients = [] } = tempoData || {};
  const { total_worked_hours = 0, target_monthly_hours = 160, percentage_completed = 0, today_entry } = stats || {};

  const [description, setDescription] = useState('');
  const [clientNameText, setClientNameText] = useState('TechCorp Argentina S.A.');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');

  const dailyMinutes = logs.reduce((sum, l) => {
    if (!l.start_time || !l.end_time) return sum;
    const [sH, sM] = l.start_time.split(':').map(Number);
    const [eH, eM] = l.end_time.split(':').map(Number);
    return sum + (eH * 60 + eM) - (sH * 60 + sM);
  }, 0);

  const dailyHours = (dailyMinutes / 60).toFixed(1);
  const dailyTargetHours = 8.0;
  const dailyProgress = Math.min(100, Math.round((dailyHours / dailyTargetHours) * 100));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description || !startTime || !endTime || !clientNameText) return;

    onAddLog({
      date: selectedDate,
      start_time: startTime,
      end_time: endTime,
      description,
      area: activeArea,
      client_name: clientNameText,
      cuit: '30-71234567-8'
    });

    setDescription('');
    setStartTime(endTime);
    setEndTime('13:00');
  };

  const isClockInDone = Boolean(today_entry?.clock_in);
  const isClockOutDone = Boolean(today_entry?.clock_out);

  return (
    <div className="flex flex-col gap-6">
      {/* TARJETA DE AUDITORÍA Y ESTADO DEL FICHADOR EN CONJUNTO CON FICHERO */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Estado de Fichado de Jornada</h3>
            <p className="text-xs text-slate-500">
              {isClockOutDone ? (
                <span>
                  Jornada registrada: <strong className="text-slate-900 font-bold">{today_entry.clock_in} hs a {today_entry.clock_out} hs</strong>
                </span>
              ) : isClockInDone ? (
                <span>
                  Ingreso registrado: <strong className="text-emerald-700 font-bold">{today_entry.clock_in} hs</strong> (Egreso pendiente)
                </span>
              ) : (
                <span className="text-amber-700 font-semibold">
                  ⚠️ Aún no has iniciado la jornada en el Fichador de Jornada.
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className={`px-3 py-1 rounded-full font-bold uppercase border ${
            isClockOutDone
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : isClockInDone
              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            {isClockOutDone ? 'Jornada Cerrada' : isClockInDone ? 'En Curso' : 'Sin Fichar'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition duration-150">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Jornada Diaria</span>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
              {dailyProgress}% OK
            </span>
          </div>

          <div className="my-2">
            <div className="text-2xl text-slate-900 font-extrabold tracking-tight">
              {dailyHours} <span className="text-xs text-slate-500 font-medium">/ 8.0 hs hoy</span>
            </div>
          </div>

          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden w-full mt-1">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${dailyProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition duration-150">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Acumulado Mensual</span>
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
              {percentage_completed}% Objetivo
            </span>
          </div>

          <div className="my-2">
            <div className="text-2xl text-slate-900 font-extrabold tracking-tight">
              {total_worked_hours} <span className="text-xs text-slate-500 font-medium">/ {target_monthly_hours} hs</span>
            </div>
          </div>

          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden w-full mt-1">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${Math.min(100, percentage_completed)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition duration-150 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Fichero de Fecha</span>
            <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase font-mono">
              {activeArea}
            </span>
          </div>

          <div className="my-1 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
            <input
              type="date"
              className="modern-input text-xs font-mono w-full"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden w-full mt-1">
            <div className="h-full bg-amber-500 w-full"></div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Cargar Actividad de la Jornada
        </h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end mb-6">
          <div className="md:col-span-4">
            <label className="text-[11px] text-slate-500 block mb-1 font-semibold">Descripción de la Actividad</label>
            <input
              type="text"
              placeholder="Escribe el detalle de la tarea realizada..."
              className="modern-input w-full text-xs"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-500 block mb-1 font-semibold">Cliente / Empresa</label>
            <input
              type="text"
              placeholder="Escribe el nombre del cliente..."
              className="modern-input w-full text-xs"
              value={clientNameText}
              onChange={(e) => setClientNameText(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 block mb-1 font-semibold">Hora Inicio</label>
            <input
              type="time"
              className="modern-input w-full text-xs font-mono text-center"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 block mb-1 font-semibold">Hora Fin</label>
            <input
              type="time"
              className="modern-input w-full text-xs font-mono text-center"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-1 flex justify-end">
            <button
              type="submit"
              className="modern-btn-primary w-full justify-center text-xs py-2 px-1"
              title="Registrar Horas"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700 min-w-[600px]">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Horario</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Descripción Actividad</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-slate-400 italic">
                    No hay registros de horas cargados para esta fecha.
                  </td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3 font-mono font-bold text-indigo-700">
                      {log.start_time} - {log.end_time}
                    </td>
                    <td className="p-3 text-slate-800 font-semibold">{log.client_name}</td>
                    <td className="p-3 text-slate-600">{log.description}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        className="text-slate-400 hover:text-rose-600 transition p-1"
                        onClick={() => onDeleteLog(log.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
