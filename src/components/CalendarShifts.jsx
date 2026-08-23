import React from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CalendarShifts({ calendarData }) {
  const { shifts = [], completedEntries = [] } = calendarData || {};

  // Days of week headers
  const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  // Demo August 2026 calendar days generation
  // August 2026 starts on Saturday (Aug 1), so 5 offset days from July
  const daysInAugust = 31;
  const calendarCells = [];

  // Generate days 1 to 31 for August 2026
  for (let day = 1; day <= daysInAugust; day++) {
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    const dateStr = `2026-08-${formattedDay}`;

    // Find if completed
    const completed = completedEntries.find(e => e.entry_date === dateStr);
    // Find assigned shift
    const shift = shifts.find(s => s.shift_date === dateStr);

    calendarCells.push({
      dayNumber: day,
      dateStr,
      completed,
      shift,
      isToday: dateStr === '2026-08-23'
    });
  }

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Calendario de Turnos y Horas</h2>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Días Completados
          </span>
          <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Turnos Futuros
          </span>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="calendar-grid">
        {daysOfWeek.map(d => (
          <div key={d} className="calendar-day-header">{d}</div>
        ))}

        {/* Blank padding cells for Aug 1 (Saturday) */}
        <div className="calendar-cell opacity-25"><span className="text-xs text-slate-600">27</span></div>
        <div className="calendar-cell opacity-25"><span className="text-xs text-slate-600">28</span></div>
        <div className="calendar-cell opacity-25"><span className="text-xs text-slate-600">29</span></div>
        <div className="calendar-cell opacity-25"><span className="text-xs text-slate-600">30</span></div>
        <div className="calendar-cell opacity-25"><span className="text-xs text-slate-600">31</span></div>

        {/* Days of August 2026 */}
        {calendarCells.map(c => (
          <div
            key={c.dayNumber}
            className={`calendar-cell ${c.completed ? 'has-completed' : ''} ${c.shift ? 'has-shift' : ''} ${c.isToday ? 'today' : ''}`}
          >
            <div className="flex justify-between items-center">
              <span className={`text-xs font-bold ${c.isToday ? 'text-indigo-400' : 'text-slate-300'}`}>
                {c.dayNumber}
              </span>
              {c.isToday && (
                <span className="text-[9px] bg-indigo-500 text-white font-extrabold px-1 rounded">HOY</span>
              )}
            </div>

            <div className="mt-1">
              {/* If day has completed logged hours */}
              {c.completed && (
                <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 p-1 rounded text-[10px] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>{c.completed.total_worked_hours} hs diarias</span>
                </div>
              )}

              {/* If day has future shift assigned */}
              {c.shift && (
                <div className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 p-1 rounded text-[10px] font-bold mt-1">
                  <div>Turno: {c.shift.start_time} - {c.shift.end_time}</div>
                  <div className="text-[9px] text-indigo-200 capitalize opacity-90">{c.shift.assigned_area}</div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
