import React, { useState } from 'react';
import { Clock, Plus, Trash2, Calendar, TrendingUp, CheckCircle2, Building2, Tag } from 'lucide-react';
import CustomDropdown from './CustomDropdown';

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

  const clientOptions = clients.map(c => ({
    value: c.cuit,
    label: `${c.business_name} (${c.cuit})`
  }));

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
      {/* Mini-Cards de Resumen de Horas & Barras de Progreso Lineales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Horas del Día */}
        <div className="saas-card flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Jornada Diaria</span>
            <span className="badge badge-emerald">{dailyProgress}% Completado</span>
          </div>
          <div className="flex items-baseline gap-2 my-1">
            <span className="text-3xl font-extrabold text-white">{dailyHours}</span>
            <span className="text-xs text-slate-400 font-medium">/ 8.0 hs hoy</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden mt-2 border border-slate-800">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${dailyProgress}%` }}
            ></div>
          </div>
        </div>

        {/* Card 2: Horas Acumuladas Mensuales */}
        <div className="saas-card flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Acumulado Mensual</span>
            <span className="badge badge-indigo">{percentage_completed}% Objetivo</span>
          </div>
          <div className="flex items-baseline gap-2 my-1">
            <span className="text-3xl font-extrabold text-white">{total_worked_hours}</span>
            <span className="text-xs text-slate-400 font-medium">/ {target_monthly_hours} hs</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden mt-2 border border-slate-800">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${Math.min(100, percentage_completed)}%` }}
            ></div>
          </div>
        </div>

        {/* Card 3: Área Actual & Selector de Fecha */}
        <div className="saas-card flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Fichero de Jornada</span>
            <span className="badge badge-amber uppercase font-mono">{activeArea}</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <input
              type="date"
              className="saas-input text-xs font-mono py-1"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Formulario Interactivo de Registro de Actividad */}
      <div className="saas-card">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-400" /> Cargar Nueva Actividad Realizada
        </h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Descripción de la Actividad</label>
            <input
              type="text"
              placeholder="ej. Revisión de DDJJ IVA / Liquidación F.931..."
              className="saas-input text-xs"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Hora Inicio</label>
            <input
              type="time"
              className="saas-input text-xs font-mono text-center"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Hora Fin</label>
            <input
              type="time"
              className="saas-input text-xs font-mono text-center"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Cliente / CUIT</label>
            <select
              className="saas-input text-xs bg-slate-900"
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

          <div className="md:col-span-1">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-3 rounded-md text-xs transition flex justify-center items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Registrar
            </button>
          </div>
        </form>
      </div>

      {/* Historial Data-Dense de Actividades del Día */}
      <div className="saas-card">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Actividades Registradas ({selectedDate})
          </h3>
          <span className="text-xs text-indigo-400 font-mono font-bold">
            Total Día: {dailyHours} hs
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {logs.length === 0 ? (
            <div className="text-xs text-slate-500 italic p-4 text-center bg-slate-900/40 rounded-md border border-slate-800/60">
              No hay actividades registradas aún en esta fecha.
            </div>
          ) : (
            logs.map(log => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 bg-slate-900/90 rounded-md border border-slate-800/80 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                    {log.start_time} - {log.end_time}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-white">{log.description}</div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-500" /> {log.client_name}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-slate-500">{log.cuit}</span>
                      <span>•</span>
                      <span className="badge badge-slate text-[10px] capitalize">{log.area}</span>
                    </div>
                  </div>
                </div>

                <button
                  className="text-slate-500 hover:text-rose-400 p-1 transition"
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
  );
}
