import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, Coffee, Briefcase } from 'lucide-react';

export default function UserWorkCalendar({ currentUser }) {
  const [shifts, setShifts] = useState([]);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetch(`/api/calendar/user-shifts?user_id=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.shifts) setShifts(data.shifts);
        if (data.entries) setEntries(data.entries);
      })
      .catch(err => console.error(err));
  }, [currentUser.id]);

  const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  // August 2026 has 31 days. Starts on Saturday (5 padding days)
  const daysInAugust = 31;
  const calendarCells = [];

  for (let day = 1; day <= daysInAugust; day++) {
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    const dateStr = `2026-08-${formattedDay}`;

    const shift = shifts.find(s => s.shift_date === dateStr);
    const entry = entries.find(e => e.entry_date === dateStr);

    calendarCells.push({
      dayNumber: day,
      dateStr,
      shift,
      entry,
      isToday: dateStr === '2026-08-24'
    });
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm flex flex-col gap-4">
      {/* Header del Calendario */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Calendario de Turnos y Días Francos</h2>
            <p className="text-xs text-slate-500">Agosto 2026 • Programación de jornadas de trabajo y descansos</p>
          </div>
        </div>

        {/* Referencia de Colores / Leyenda */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-indigo-700">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Día de Trabajo
          </span>
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Día Franco
          </span>
        </div>
      </div>

      {/* Grid Mensual */}
      <div className="grid grid-cols-7 gap-2 mt-1">
        {daysOfWeek.map(d => (
          <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase pb-1">
            {d}
          </div>
        ))}

        {/* Blank Offset Cells for Aug 1 (Saturday) */}
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-2 min-h-[75px] opacity-40">
          <span className="text-xs text-slate-400">27</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-2 min-h-[75px] opacity-40">
          <span className="text-xs text-slate-400">28</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-2 min-h-[75px] opacity-40">
          <span className="text-xs text-slate-400">29</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-2 min-h-[75px] opacity-40">
          <span className="text-xs text-slate-400">30</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-2 min-h-[75px] opacity-40">
          <span className="text-xs text-slate-400">31</span>
        </div>

        {/* Days 1 to 31 */}
        {calendarCells.map(c => {
          const isFranco = c.shift?.shift_type === 'franco';
          const isTrabajo = c.shift?.shift_type === 'trabajo' || c.entry;

          return (
            <div
              key={c.dayNumber}
              className={`border rounded-lg p-2 min-h-[80px] flex flex-col justify-between transition duration-150 ${
                c.isToday
                  ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-600/10'
                  : isFranco
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : isTrabajo
                  ? 'bg-indigo-50/30 border-indigo-200'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className={`text-xs font-extrabold ${c.isToday ? 'text-indigo-600' : 'text-slate-700'}`}>
                  {c.dayNumber}
                </span>
                {c.isToday && (
                  <span className="text-[9px] bg-indigo-600 text-white font-extrabold px-1 rounded">HOY</span>
                )}
              </div>

              <div className="mt-1">
                {/* FRANCO */}
                {isFranco && (
                  <div className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                    <Coffee className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>FRANCO</span>
                  </div>
                )}

                {/* DIA DE TRABAJO Y SHIFT */}
                {c.shift && !isFranco && (
                  <div className="bg-indigo-100 text-indigo-900 border border-indigo-200 p-1 rounded text-[10px] font-bold">
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-indigo-600 shrink-0" />
                      <span>{c.shift.start_time} - {c.shift.end_time}</span>
                    </div>
                  </div>
                )}

                {/* HORAS COMPLETADAS */}
                {c.entry && (
                  <div className="mt-0.5 bg-emerald-50 text-emerald-700 font-mono text-[9px] font-bold px-1 rounded border border-emerald-200">
                    ✓ {c.entry.total_worked_hours} hs fichadas
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
