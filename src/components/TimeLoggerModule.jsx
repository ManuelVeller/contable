import React, { useState } from 'react';
import { Clock, Plus, Trash2, Calendar, Building2 } from 'lucide-react';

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
  const { total_worked_hours = 0, target_monthly_hours = 160, percentage_completed = 0 } = stats || {};

  // Form State
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [clientCuit, setClientCuit] = useState('30-71234567-8');

  // Compute daily hours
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
    if (!description || !startTime || !endTime) return;

    const selectedClientObj = clients.find(c => c.cuit === clientCuit) || clients[0];

    onAddLog({
      date: selectedDate,
      start_time: startTime,
      end_time: endTime,
      description,
      area: activeArea,
      client_name: selectedClientObj ? selectedClientObj.business_name : 'Cliente General',
      cuit: clientCuit
    });

    setDescription('');
    setStartTime(endTime);
    setEndTime('13:00');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* GRID DE MÉTRICAS (SUPERIOR): grid-cols-2 lg:grid-cols-3 gap-4 */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Jornada Diaria */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Jornada Diaria</span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
              {dailyProgress}% OK
            </span>
          </div>

          <div className="my-2">
            <div className="text-2xl text-slate-100 font-bold tracking-tight">
              {dailyHours} <span className="text-xs text-slate-400 font-normal">/ 8.0 hs hoy</span>
            </div>
          </div>

          {/* Barra de progreso de 6px de alto */}
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden w-full mt-1">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${dailyProgress}%` }}
            ></div>
          </div>
        </div>

        {/* Card 2: Acumulado Mensual */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Acumulado Mensual</span>
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
              {percentage_completed}% Objetivo
            </span>
          </div>

          <div className="my-2">
            <div className="text-2xl text-slate-100 font-bold tracking-tight">
              {total_worked_hours} <span className="text-xs text-slate-400 font-normal">/ {target_monthly_hours} hs</span>
            </div>
          </div>

          {/* Barra de progreso de 6px de alto */}
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden w-full mt-1">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${Math.min(100, percentage_completed)}%` }}
            ></div>
          </div>
        </div>

        {/* Card 3: Área Activa & Selector de Fecha */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Fichero de Fecha</span>
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase font-mono">
              {activeArea}
            </span>
          </div>

          <div className="my-1 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
            <input
              type="date"
              className="bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-lg px-2.5 py-1 font-mono focus:outline-none focus:border-indigo-500 w-full"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden w-full mt-1">
            <div className="h-full bg-amber-500 w-full"></div>
          </div>
        </div>
      </div>

      {/* SECCIÓN PRINCIPAL (FICHERO DE ACTIVIDADES): Tarjeta Delimitada bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 */}
      <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl backdrop-blur-sm">
        <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-400" /> Cargar Actividad de la Jornada
        </h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end mb-6">
          <div className="md:col-span-5">
            <label className="text-[11px] text-slate-400 block mb-1 font-medium">Descripción de la Actividad</label>
            <input
              type="text"
              placeholder="Escribe el detalle de la tarea realizada..."
              className="w-full bg-slate-950 border border-slate-800/80 text-slate-100 text-xs rounded-lg px-3 py-2 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition duration-150"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-medium">Hora Inicio</label>
            <input
              type="time"
              className="w-full bg-slate-950 border border-slate-800/80 text-slate-100 text-xs font-mono text-center rounded-lg px-2.5 py-2 focus:outline-none focus:border-indigo-500 transition duration-150"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-medium">Hora Fin</label>
            <input
              type="time"
              className="w-full bg-slate-950 border border-slate-800/80 text-slate-100 text-xs font-mono text-center rounded-lg px-2.5 py-2 focus:outline-none focus:border-indigo-500 transition duration-150"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-400 block mb-1 font-medium">Cliente / CUIT</label>
            <select
              className="w-full bg-slate-950 border border-slate-800/80 text-slate-100 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500 transition duration-150"
              value={clientCuit}
              onChange={(e) => setClientCuit(e.target.value)}
            >
              {clients.map(c => (
                <option key={c.id} value={c.cuit}>
                  {c.business_name} ({c.cuit})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-12 flex justify-end mt-1">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2 px-5 rounded-lg transition duration-150 flex items-center gap-1.5 shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Registrar Actividad
            </button>
          </div>
        </form>

        {/* LISTADO DE ACTIVIDADES REGISTRADAS */}
        <div className="border-t border-slate-800/80 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Historial de Actividades ({selectedDate})
            </h4>
            <span className="text-xs font-mono font-bold text-indigo-400">
              Total Fichado: {dailyHours} hs
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {logs.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-4 text-center bg-slate-950/40 rounded-lg border border-slate-800/60">
                No hay actividades registradas en esta jornada. Utiliza el formulario superior para añadir tareas.
              </div>
            ) : (
              logs.map(log => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-slate-950/60 rounded-lg border border-slate-800/60 hover:border-slate-700/80 transition duration-150"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
                      {log.start_time} - {log.end_time}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{log.description}</div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-500" /> {log.client_name}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-slate-500">{log.cuit}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-md hover:bg-slate-800/50 transition duration-150 cursor-pointer"
                    onClick={() => onDeleteLog(log.id)}
                    title="Eliminar actividad"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
