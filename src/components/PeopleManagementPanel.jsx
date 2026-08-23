import React, { useState, useEffect } from 'react';
import { Lock, ShieldAlert, Users, CalendarPlus, Clock, CheckCircle2, UserCheck, AlertCircle } from 'lucide-react';

export default function PeopleManagementPanel({ currentUser, profiles }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form for shift assignment
  const [targetUserId, setTargetUserId] = useState('u3');
  const [shiftDate, setShiftDate] = useState('2026-08-29');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [assignedArea, setAssignedArea] = useState('impositiva');
  const [notes, setNotes] = useState('Asignación de Cierre de Mes');

  const fetchPeopleData = () => {
    setLoading(true);
    setError(null);

    fetch(`/api/people/employees?user_id=${currentUser.id}`)
      .then(res => {
        if (res.status === 403) {
          throw new Error('Acceso Denegado. Se requieren permisos de Admin, Socio o RRHH.');
        }
        return res.json();
      })
      .then(resData => {
        setData(resData);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPeopleData();
  }, [currentUser.id]);

  const handleAssignShift = (e) => {
    e.preventDefault();
    fetch('/api/people/assign-shift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: currentUser.id,
        target_user_id: targetUserId,
        shift_date: shiftDate,
        start_time: startTime,
        end_time: endTime,
        assigned_area: assignedArea,
        notes
      })
    })
      .then(res => res.json())
      .then(() => fetchPeopleData());
  };

  // If user doesn't have permission (e.g. Junior Analista)
  if (error || (!loading && !['admin', 'rrhh'].includes(currentUser.role))) {
    return (
      <div className="glass-card p-12 text-center max-w-2xl mx-auto my-8 border-red-500/30 bg-red-950/20">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
          <Lock className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Panel Restringido a RRHH y Administración</h2>
        <p className="text-sm text-slate-300 mb-6">
          Tu usuario actual (<strong className="text-amber-300">{currentUser.full_name}</strong>) posee el rol{' '}
          <span className="role-badge junior">{currentUser.role}</span>. Únicamente los perfiles con rol de{' '}
          <strong className="text-emerald-300">Admin / Socio</strong> o <strong className="text-amber-300">RRHH</strong> tienen acceso a este panel centralizado.
        </p>

        <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-left text-xs text-slate-400 mb-6">
          <div className="font-bold text-indigo-400 mb-1 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" /> Tip para la Maqueta / Demostración:
          </div>
          Para probar el Panel de Gente, cambiá el perfil activo en la barra superior a <strong>Dra. Valeria Gómez (ADMIN)</strong> o <strong>Lic. Martín Peralta (RRHH)</strong>.
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center p-8 text-slate-400">Cargando Panel de Gestión de Gente...</div>;
  }

  const employees = data?.employees || [];
  const shifts = data?.shifts || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header Panel RRHH */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Panel Especial de Gestión de Gente y RRHH</h2>
            <p className="text-xs text-slate-300">
              Control de asistencia, auditoría de horas trabajadas y asignación de turnos futuros
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          <UserCheck className="w-4 h-4" /> Acceso Autorizado ({currentUser.role.toUpperCase()})
        </div>
      </div>

      {/* Tabla Auditada de Empleados y Horas */}
      <div className="glass-card">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" />
          Resumen General de Empleados (Agosto 2026)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Empleado</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Área Principal</th>
                <th className="p-3">Horas Acumuladas</th>
                <th className="p-3">Días Trabajados</th>
                <th className="p-3">Fichado Hoy (23/08)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {employees.map(emp => (
                <tr key={emp.profile.id} className="hover:bg-slate-800/40">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={emp.profile.avatar_url}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                    />
                    <div>
                      <div className="font-bold text-white">{emp.profile.full_name}</div>
                      <div className="text-[11px] text-slate-400">{emp.profile.email}</div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`role-badge ${emp.profile.role}`}>
                      {emp.profile.role}
                    </span>
                  </td>
                  <td className="p-3 capitalize font-medium text-slate-300">
                    {emp.profile.default_area}
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-emerald-400 text-sm">{emp.total_hours_month} hs</span>
                  </td>
                  <td className="p-3">{emp.completed_days} días</td>
                  <td className="p-3">
                    {emp.today_clock_in !== '-' ? (
                      <span className="bg-emerald-500/20 text-emerald-300 font-mono px-2 py-1 rounded border border-emerald-500/30">
                        {emp.today_clock_in} hs (Ingresó)
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">No fichó</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Programador / Asignador de Turnos Futuros */}
      <div className="glass-card">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <CalendarPlus className="w-5 h-5 text-indigo-400" />
          Programar y Asignar Turnos Futuros
        </h3>

        <form onSubmit={handleAssignShift} className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Empleado</label>
            <select
              className="form-select text-xs"
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
            >
              {profiles.map(p => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Fecha del Turno</label>
            <input
              type="date"
              className="form-input text-xs font-mono"
              value={shiftDate}
              onChange={(e) => setShiftDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Hora Inicio</label>
            <input
              type="time"
              className="form-input text-xs font-mono"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Hora Fin</label>
            <input
              type="time"
              className="form-input text-xs font-mono"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Área Asignada</label>
            <select
              className="form-select text-xs"
              value={assignedArea}
              onChange={(e) => setAssignedArea(e.target.value)}
            >
              <option value="impositiva">Impositiva / Fiscal</option>
              <option value="laboral">Laboral / Sueldos</option>
              <option value="contable">Contable / Auditoría</option>
              <option value="vencimientos">Vencimientos Fiscales</option>
              <option value="societario">Societario / Legal</option>
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" className="btn-primary text-xs w-full justify-center">
              <CalendarPlus className="w-4 h-4" /> Asignar Turno
            </button>
          </div>
        </form>

        {/* Turnos Registrados */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Próximos Turnos Programados ({shifts.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {shifts.map(s => (
              <div key={s.id} className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800 text-xs">
                <div className="flex justify-between font-bold text-white">
                  <span>{s.shift_date}</span>
                  <span className="text-indigo-400">{s.start_time} - {s.end_time}</span>
                </div>
                <div className="text-[11px] text-slate-400 capitalize mt-1">Área: {s.assigned_area}</div>
                {s.notes && <div className="text-[10px] text-slate-500 italic mt-0.5">{s.notes}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
