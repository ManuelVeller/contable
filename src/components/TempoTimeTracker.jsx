import React, { useState } from 'react';
import { Clock, Play, CheckCircle2, Plus, Trash2, Calendar, Building2, Tag, AlertCircle } from 'lucide-react';

export default function TempoTimeTracker({
  tempoData,
  onClockIn,
  onClockOut,
  onAddLog,
  onDeleteLog,
  selectedDate,
  setSelectedDate
}) {
  const { clock_in, clock_out, logs = [], clients = [] } = tempoData || {};

  // Form State for new activity (Jira Tempo entry)
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [description, setDescription] = useState('Reunión con Marketing');
  const [area, setArea] = useState('contable');
  const [clientName, setClientName] = useState('TechCorp Argentina S.A.');
  const [customClockIn, setCustomClockIn] = useState('08:00');

  // Compute total logged minutes & hours
  const totalMinutes = logs.reduce((sum, l) => {
    if (!l.start_time || !l.end_time) return sum;
    const [sH, sM] = l.start_time.split(':').map(Number);
    const [eH, eM] = l.end_time.split(':').map(Number);
    return sum + (eH * 60 + eM) - (sH * 60 + sM);
  }, 0);

  const formattedLoggedHours = (totalMinutes / 60).toFixed(1);

  const handleSubmitActivity = (e) => {
    e.preventDefault();
    if (!description || !startTime || !endTime) return;
    onAddLog({
      date: selectedDate,
      start_time: startTime,
      end_time: endTime,
      description,
      area,
      client_name: clientName
    });
    // Reset form defaults for next block
    setStartTime(endTime);
    setEndTime('13:00');
    setDescription('');
  };

  // Timeline visual calculation (Range: 08:00 to 20:00 = 12 hours = 720 minutes)
  const timelineStartMin = 8 * 60;
  const timelineTotalMin = 12 * 60;

  const getBlockStyle = (log) => {
    if (!log.start_time || !log.end_time) return {};
    const [sH, sM] = log.start_time.split(':').map(Number);
    const [eH, eM] = log.end_time.split(':').map(Number);
    const logStartMin = sH * 60 + sM;
    const logEndMin = eH * 60 + eM;

    const leftPercent = Math.max(0, ((logStartMin - timelineStartMin) / timelineTotalMin) * 100);
    const widthPercent = Math.min(100 - leftPercent, ((logEndMin - logStartMin) / timelineTotalMin) * 100);

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`,
      position: 'absolute'
    };
  };

  const getAreaClass = (areaType) => {
    switch (areaType) {
      case 'impositiva': return 'block-impositiva';
      case 'laboral': return 'block-laboral';
      case 'contable': return 'block-contable';
      case 'vencimientos': return 'block-vencimientos';
      case 'societario': return 'block-societario';
      default: return 'block-contable';
    }
  };

  return (
    <div className="glass-card tempo-section relative">
      {/* Header Bar with Date Selector & Clock-In Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Registro Diario Tempo</h2>
            <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2.5 py-0.5 rounded-full border border-indigo-500/30">
              Estilo Jira Tempo
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Línea de tiempo del día y desglose de actividades
          </p>
        </div>

        {/* Timeline Selector (e.g. 23/08/26) */}
        <div className="flex items-center gap-3 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold px-2">Seleccionar Día:</span>
          <input
            type="date"
            className="bg-slate-800 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {/* Clock-In / Check-In Banner */}
      <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <Clock className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Estado de Fichado de Ingreso</div>
            <div className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Ingreso Registrado: <span className="text-white bg-slate-800 px-2 py-0.5 rounded font-mono">{clock_in || customClockIn} hs</span>
            </div>
          </div>
        </div>

        {/* Quick Fichado Control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Hora Ingreso:</span>
          <input
            type="time"
            className="bg-slate-800 text-white text-xs px-2 py-1.5 rounded border border-slate-700 w-24 font-mono text-center"
            value={customClockIn}
            onChange={(e) => setCustomClockIn(e.target.value)}
          />
          <button
            className="btn-success text-xs py-1.5"
            onClick={() => onClockIn(customClockIn)}
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Fichar Ingreso ({customClockIn} hs)
          </button>
        </div>
      </div>

      {/* Visual Timeline Bar (08:00 - 20:00) */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
          <span>Línea de Tiempo Visual (08:00 - 20:00 hs)</span>
          <span className="text-indigo-400 font-mono font-bold">
            Total Registrado: {formattedLoggedHours} hs
          </span>
        </div>

        <div className="timeline-visual-bar">
          {logs.map((log) => (
            <div
              key={log.id}
              className={`timeline-block ${getAreaClass(log.area)}`}
              style={getBlockStyle(log)}
              title={`${log.start_time} - ${log.end_time}: ${log.description} (${log.client_name})`}
            >
              {log.start_time} - {log.end_time} | {log.description}
            </div>
          ))}
        </div>

        {/* Hour Markers */}
        <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 px-1">
          <span>08:00</span>
          <span>10:00</span>
          <span>12:00</span>
          <span>14:00</span>
          <span>16:00</span>
          <span>18:00</span>
          <span>20:00</span>
        </div>
      </div>

      {/* Formulario para Agregar Actividades (Reuniones, Liquidaciones, Tareas) */}
      <form onSubmit={handleSubmitActivity} className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/90 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Inicio</label>
          <input
            type="time"
            className="form-input text-xs font-mono text-center"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Final</label>
          <input
            type="time"
            className="form-input text-xs font-mono text-center"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>

        <div className="md:col-span-3">
          <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Actividad / Tarea</label>
          <input
            type="text"
            className="form-input text-xs"
            placeholder="ej. Reunión con Marketing / Liquidación IVA"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Área</label>
          <select
            className="form-select text-xs"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            <option value="impositiva">Impositiva / Fiscal</option>
            <option value="laboral">Laboral / Sueldos</option>
            <option value="contable">Contable / Auditoría</option>
            <option value="vencimientos">Vencimientos Fiscales</option>
            <option value="societario">Societario / Legal</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Cliente</label>
          <select
            className="form-select text-xs"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          >
            {clients.map(c => (
              <option key={c.id} value={c.business_name}>{c.business_name}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1">
          <button type="submit" className="btn-primary text-xs w-full py-2 justify-center">
            <Plus className="w-4 h-4" /> Log
          </button>
        </div>
      </form>

      {/* Lista de Actividades Registradas del Día */}
      <div className="mt-2">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
          Actividades del Día ({selectedDate})
        </h3>
        <div className="flex flex-col gap-2">
          {logs.length === 0 ? (
            <div className="text-xs text-slate-500 italic p-3 text-center bg-slate-900/30 rounded-lg">
              No hay actividades registradas en esta fecha. Usa el formulario superior para añadir tareas.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 bg-slate-900/90 rounded-lg border border-slate-800 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                    {log.start_time} - {log.end_time}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{log.description}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-500" /> {log.client_name}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 capitalize">
                        <Tag className="w-3 h-3 text-slate-500" /> {log.area}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  className="text-slate-500 hover:text-red-400 p-1 transition"
                  onClick={() => onDeleteLog(log.id)}
                  title="Eliminar registro"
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
