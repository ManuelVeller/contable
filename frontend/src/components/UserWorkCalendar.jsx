import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Coffee, Briefcase, Plus, X, CheckCircle2, ShieldAlert, Edit3 } from 'lucide-react';
import { API_BASE } from '../config';

export default function UserWorkCalendar({ currentUser }) {
  const [shifts, setShifts] = useState([]);
  const [entries, setEntries] = useState([]);
  const [selectedUser, setSelectedUser] = useState(currentUser.id);
  const [profiles, setProfiles] = useState([]);

  // Modal State for Shift Assignment
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [targetDate, setTargetDate] = useState('2026-08-24');
  const [shiftType, setShiftType] = useState('trabajo');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:30');

  const isAdmin = currentUser.role === 'admin';

  useEffect(() => {
    setSelectedUser(currentUser.id);
  }, [currentUser.id]);

  useEffect(() => {
    fetch(`${API_BASE}/api/profiles`)
      .then(res => res.json())
      .then(data => {
        if (data.profiles) setProfiles(data.profiles);
      });
  }, []);

  const fetchCalendarData = () => {
    fetch(`${API_BASE}/api/calendar/user-shifts?user_id=${selectedUser}`)
      .then(res => res.json())
      .then(data => {
        if (data.shifts) setShifts(data.shifts);
        if (data.entries) setEntries(data.entries);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchCalendarData();
  }, [selectedUser]);

  const handleCellClick = (cell) => {
    if (!isAdmin) return;
    setTargetDate(cell.dateStr);
    setShiftType(cell.shift ? cell.shift.shift_type : 'trabajo');
    setStartTime(cell.shift ? cell.shift.start_time : '08:00');
    setEndTime(cell.shift ? cell.shift.end_time : '16:30');
    setEditModalOpen(true);
  };

  const handleOpenNewShiftModal = () => {
    setTargetDate('2026-08-24');
    setShiftType('trabajo');
    setStartTime('08:00');
    setEndTime('16:30');
    setEditModalOpen(true);
  };

  const handleSaveShift = (e) => {
    e.preventDefault();
    if (!targetDate) return;

    fetch(`${API_BASE}/api/calendar/shifts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: selectedUser,
        shift_date: targetDate,
        shift_type: shiftType,
        start_time: startTime,
        end_time: endTime
      })
    })
      .then(res => res.json())
      .then((data) => {
        if (data.shift) {
          setShifts(prev => {
            const filtered = prev.filter(s => s.shift_date !== data.shift.shift_date);
            return [...filtered, data.shift];
          });
        }
        setEditModalOpen(false);
        fetchCalendarData();
      })
      .catch(err => console.error(err));
  };

  const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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

  const activeProfile = profiles.find(p => p.id === selectedUser) || currentUser;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-4">
      {/* Header del Calendario */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Calendario de Turnos y Días Francos</h2>
            <p className="text-xs text-slate-500">Agosto 2026 • Programación de jornadas de trabajo y descansos ({activeProfile.full_name})</p>
          </div>
        </div>

        {/* Controles de Selección de Usuario y Asignación Directa para Admin */}
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase px-1">Ver Perfil:</span>
                <select
                  className="modern-input text-xs py-1 px-2 font-bold text-slate-800"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  {profiles
                    .filter(p => p.id === 'u1' || p.id === 'u2' || p.id === 'u3' || p.full_name.includes('Perfil 1') || p.full_name.includes('Perfil 2') || p.full_name.includes('Perfil 3'))
                    .map(p => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} ({p.role === 'admin' ? 'Admin' : 'Colaborador'})
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="button"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                onClick={handleOpenNewShiftModal}
              >
                <Plus className="w-3.5 h-3.5" /> Programar Turno / Franco
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-indigo-700">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Día Trabajo
            </span>
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Franco
            </span>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-100 text-xs text-indigo-900 flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="w-4 h-4 text-indigo-600 shrink-0" />
            Modo Administrador: Hacé clic en cualquier celda del calendario o usá el botón "Programar Turno / Franco" para modificar la jornada de {activeProfile.full_name}.
          </span>
        </div>
      )}

      {/* Grid Mensual Responsivo */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mt-1">
        {daysOfWeek.map(d => (
          <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase pb-1">
            {d}
          </div>
        ))}

        {/* Celdas vacías de inicio de mes */}
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-1.5 min-h-[65px] opacity-40">
          <span className="text-xs text-slate-400">27</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-1.5 min-h-[65px] opacity-40">
          <span className="text-xs text-slate-400">28</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-1.5 min-h-[65px] opacity-40">
          <span className="text-xs text-slate-400">29</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-1.5 min-h-[65px] opacity-40">
          <span className="text-xs text-slate-400">30</span>
        </div>
        <div className="bg-slate-50/40 border border-slate-100 rounded-lg p-1.5 min-h-[65px] opacity-40">
          <span className="text-xs text-slate-400">31</span>
        </div>

        {/* Días del 1 al 31 */}
        {calendarCells.map(c => {
          const isFranco = c.shift?.shift_type === 'franco';
          const isTrabajo = c.shift?.shift_type === 'trabajo' || c.entry;

          return (
            <div
              key={c.dayNumber}
              onClick={() => handleCellClick(c)}
              className={`border rounded-lg p-1.5 min-h-[75px] sm:min-h-[85px] flex flex-col justify-between transition duration-150 ${
                isAdmin ? 'cursor-pointer hover:border-indigo-400 hover:shadow-sm' : ''
              } ${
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
                  <span className="text-[8px] bg-indigo-600 text-white font-extrabold px-1 rounded">HOY</span>
                )}
              </div>

              <div className="mt-1">
                {isFranco && (
                  <div className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-1">
                    <Coffee className="w-3 h-3 text-emerald-600 shrink-0 hidden sm:inline" />
                    <span>FRANCO</span>
                  </div>
                )}

                {c.shift && !isFranco && (
                  <div className="bg-indigo-100 text-indigo-900 border border-indigo-200 p-0.5 sm:p-1 rounded text-[9px] font-bold">
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-indigo-600 shrink-0 hidden sm:inline" />
                      <span>{c.shift.start_time}-{c.shift.end_time}</span>
                    </div>
                  </div>
                )}

                {c.entry && (
                  <div className="mt-0.5 bg-emerald-50 text-emerald-700 font-mono text-[8px] sm:text-[9px] font-bold px-1 rounded border border-emerald-200">
                    ✓ {c.entry.total_worked_hours} hs
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL DE EDICIÓN DE TURNO Y FRANCO PARA ADMIN */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xl max-w-sm w-full animate-in fade-in">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-indigo-600" /> Programar Turno o Franco
              </h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-700 p-1"
                onClick={() => setEditModalOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShift} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] text-slate-500 font-semibold block mb-1">Colaborador Asignado</label>
                <select
                  className="modern-input w-full text-xs font-bold text-slate-900"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.default_area.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-500 font-semibold block mb-1">Seleccionar Día</label>
                <input
                  type="date"
                  className="modern-input w-full text-xs font-mono font-bold text-slate-900"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-500 font-semibold block mb-1">Tipo de Jornada</label>
                <select
                  className="modern-input w-full text-xs font-bold"
                  value={shiftType}
                  onChange={(e) => setShiftType(e.target.value)}
                >
                  <option value="trabajo">Día de Trabajo</option>
                  <option value="franco">Día Franco / Descanso</option>
                </select>
              </div>

              {shiftType === 'trabajo' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold block mb-1">Hora Inicio</label>
                    <input
                      type="time"
                      className="modern-input w-full text-xs font-mono text-center font-bold"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold block mb-1">Hora Fin</label>
                    <input
                      type="time"
                      className="modern-input w-full text-xs font-mono text-center font-bold"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  className="modern-btn-secondary py-1.5 px-3 text-xs"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="modern-btn-primary py-1.5 px-4 text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Guardar Programación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
