import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Clock, Plus, Filter, CheckCircle2, AlertCircle, Building2, User, ListFilter } from 'lucide-react';

export default function AdminDashboardView({ activeArea, profiles, clients }) {
  const [auditData, setAuditData] = useState([]);
  const [areaFilter, setAreaFilter] = useState('todas');
  const [loading, setLoading] = useState(true);

  // Form for Admin to add task directly to Backlog
  const [backlogTitle, setBacklogTitle] = useState('');
  const [backlogArea, setBacklogArea] = useState(activeArea || 'impositiva');
  const [backlogClientCuit, setBacklogClientCuit] = useState(clients[0]?.cuit || '30-71234567-8');
  const [backlogAssignee, setBacklogAssignee] = useState(profiles[0]?.full_name || 'Sofia Martínez');
  const [backlogDueDate, setBacklogDueDate] = useState('2026-08-30');
  const [backlogPriority, setBacklogPriority] = useState('alta');

  const fetchAuditData = () => {
    setLoading(true);
    fetch('/api/admin/hours-audit?month=2026-08&date=2026-08-24')
      .then(res => res.json())
      .then(data => {
        if (data.audit) setAuditData(data.audit);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const handleAdminCreateBacklogTask = (e) => {
    e.preventDefault();
    if (!backlogTitle) return;

    const selectedClient = clients.find(c => c.cuit === backlogClientCuit) || clients[0];

    fetch(`/api/areas/${backlogArea}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: backlogTitle,
        client: selectedClient ? selectedClient.business_name : 'Cliente General',
        cuit: backlogClientCuit,
        assigned_to_name: backlogAssignee,
        due_date: backlogDueDate,
        priority: backlogPriority
      })
    })
      .then(res => res.json())
      .then(() => {
        setBacklogTitle('');
        alert(`Tarea "${backlogTitle}" asignada exitosamente en el Backlog de ${backlogArea.toUpperCase()} a ${backlogAssignee}.`);
      });
  };

  const filteredAudit = areaFilter === 'todas'
    ? auditData
    : auditData.filter(item => item.profile.default_area === areaFilter);

  // Group counts
  const impositivaCount = auditData.filter(item => item.profile.default_area === 'impositiva').length;
  const laboralCount = auditData.filter(item => item.profile.default_area === 'laboral').length;
  const contableCount = auditData.filter(item => item.profile.default_area === 'contable').length;

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER SUPERVISIÓN DE PERFIL ADMINISTRADOR */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 border border-rose-100">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Panel de Control & Supervisión Administrador</h2>
            <p className="text-xs text-slate-500">
              Auditoría de carga de horas diaria y mensual del personal (13 Empleados totales en el estudio)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3 py-1 rounded-full uppercase font-mono">
            PERFIL ADMIN
          </span>
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1 rounded-full font-mono">
            13 Colaboradores Totales
          </span>
        </div>
      </div>

      {/* FORMULARIO ADMIN: Cargar Tarea Directamente en el Backlog */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600" /> Permiso Admin: Cargar Tarea en el Backlog
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">Asignar a cualquiera de los 13 miembros</span>
        </div>

        <form onSubmit={handleAdminCreateBacklogTask} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Título de la Tarea para el Backlog</label>
            <input
              type="text"
              placeholder="ej. Auditoría de Cierre Ganancias / Recálculo Formulario 931..."
              className="modern-input w-full text-xs"
              value={backlogTitle}
              onChange={(e) => setBacklogTitle(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Área de Trabajo</label>
            <select
              className="modern-input w-full text-xs capitalize"
              value={backlogArea}
              onChange={(e) => setBacklogArea(e.target.value)}
            >
              <option value="impositiva">Impositiva (4 Empleados)</option>
              <option value="laboral">Laboral (4 Empleados)</option>
              <option value="contable">Contable (5 Empleados)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Responsable Asignado</label>
            <select
              className="modern-input w-full text-xs"
              value={backlogAssignee}
              onChange={(e) => setBacklogAssignee(e.target.value)}
            >
              {profiles.map(p => (
                <option key={p.id} value={p.full_name}>
                  {p.full_name} ({p.default_area.substring(0, 3).toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Cliente / CUIT</label>
            <select
              className="modern-input w-full text-xs"
              value={backlogClientCuit}
              onChange={(e) => setBacklogClientCuit(e.target.value)}
            >
              {clients.map(c => (
                <option key={c.id} value={c.cuit}>
                  {c.business_name} ({c.cuit})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Vencimiento</label>
            <input
              type="date"
              className="modern-input w-full text-xs font-mono"
              value={backlogDueDate}
              onChange={(e) => setBacklogDueDate(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-12 flex justify-end mt-1">
            <button
              type="submit"
              className="modern-btn-primary py-2 px-5"
            >
              <Plus className="w-4 h-4" /> Cargar Tarea al Backlog
            </button>
          </div>
        </form>
      </div>

      {/* SECCIÓN AUDITORÍA DE HORAS DIARIA Y MENSUAL (13 EMPLEADOS) */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Auditoría de Carga de Horas Diaria & Mensual</h3>
          </div>

          {/* Filtros por Área (4 Impositiva, 4 Laboral, 5 Contable) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                areaFilter === 'todas' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              onClick={() => setAreaFilter('todas')}
            >
              Todas (13)
            </button>

            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                areaFilter === 'impositiva' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              onClick={() => setAreaFilter('impositiva')}
            >
              Impositiva ({impositivaCount})
            </button>

            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                areaFilter === 'laboral' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              onClick={() => setAreaFilter('laboral')}
            >
              Laboral ({laboralCount})
            </button>

            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                areaFilter === 'contable' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              onClick={() => setAreaFilter('contable')}
            >
              Contable ({contableCount})
            </button>
          </div>
        </div>

        {/* TABLA AUDITADA DE LOS EMPLEADOS */}
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Área Sector</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Fichado Hoy (24/08)</th>
                <th className="p-3">Horas Hoy</th>
                <th className="p-3">Acumulado Mes (Agosto)</th>
                <th className="p-3">% Cumplimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {filteredAudit.map(item => (
                <tr key={item.profile.id} className="hover:bg-slate-50/80 transition duration-150">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={item.profile.avatar_url}
                      alt={item.profile.full_name}
                      className="w-8 h-8 rounded-full border border-slate-200 object-cover shrink-0"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{item.profile.full_name}</div>
                      <div className="text-[10px] text-slate-400">{item.profile.email}</div>
                    </div>
                  </td>
                  <td className="p-3 capitalize font-semibold text-slate-700">
                    <span className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] px-2 py-0.5 rounded">
                      {item.profile.default_area}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                      item.profile.role === 'admin' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}>
                      {item.profile.role}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-slate-600 font-medium">
                    {item.today_clock_in !== '-' ? (
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                        {item.today_clock_in} - {item.today_clock_out}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">No fichó</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="font-extrabold text-slate-900 font-mono text-xs">{item.today_hours} hs</span>
                  </td>
                  <td className="p-3 font-bold text-indigo-700 font-mono">
                    {item.month_hours} / {item.target_month_hours} hs
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${item.month_percentage}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-[11px] text-slate-700 font-mono">{item.month_percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
