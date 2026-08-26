import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Clock, Plus, Filter, CheckCircle2, AlertCircle, Building2, User, ListFilter, Calendar, FileSpreadsheet, X, Check } from 'lucide-react';
import { API_BASE } from '../config';

export default function AdminDashboardView({ activeArea, profiles, clients }) {
  const [auditData, setAuditData] = useState([]);
  const [areaFilter, setAreaFilter] = useState('todas');
  const [loading, setLoading] = useState(true);

  // Default a Perfil 2 (u2) para el Resumen Mensual
  const [monthlyModalOpen, setMonthlyModalOpen] = useState(false);
  const [selectedUserForSummary, setSelectedUserForSummary] = useState('u2');
  const [monthlySummaryData, setMonthlySummaryData] = useState(null);

  // Form for Admin to add task directly to Backlog
  const [backlogTitle, setBacklogTitle] = useState('');
  const [backlogArea, setBacklogArea] = useState(activeArea || 'impositiva');
  const [backlogClientText, setBacklogClientText] = useState('');
  const [backlogAssignee, setBacklogAssignee] = useState('Perfil 2');
  const [backlogDueDate, setBacklogDueDate] = useState('2026-08-30');
  const [backlogPriority, setBacklogPriority] = useState('alta');

  const fetchAuditData = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/admin/hours-audit?month=2026-08&date=2026-08-24`)
      .then(res => res.json())
      .then(data => {
        if (data.audit) {
          const sanitized = data.audit
            .filter(item => item.profile.id === 'u1' || item.profile.id === 'u2' || item.profile.id === 'u3' || item.profile.full_name.includes('Perfil 1') || item.profile.full_name.includes('Perfil 2') || item.profile.full_name.includes('Perfil 3'))
            .map(item => {
              const num = item.profile.id === 'u1' ? 1 : item.profile.id === 'u2' ? 2 : 3;
              return {
                ...item,
                profile: {
                  ...item.profile,
                  full_name: `Perfil ${num}`,
                  email: `perfil${num}@mail.com`
                }
              };
            });
          setAuditData(sanitized);
        }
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

  const fetchMonthlySummary = (userId) => {
    const targetId = userId || 'u2';
    fetch(`${API_BASE}/api/admin/monthly-summary?user_id=${targetId}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.profile) {
          const num = data.profile.id === 'u1' ? 1 : data.profile.id === 'u2' ? 2 : 3;
          data.profile.full_name = `Perfil ${num}`;
          data.profile.email = `perfil${num}@mail.com`;
        }
        setMonthlySummaryData(data);
      });
  };

  const handleOpenMonthlySummary = () => {
    fetchMonthlySummary(selectedUserForSummary);
    setMonthlyModalOpen(true);
  };

  const handleUserChangeForSummary = (userId) => {
    setSelectedUserForSummary(userId);
    fetchMonthlySummary(userId);
  };

  const handleAdminCreateBacklogTask = (e) => {
    e.preventDefault();
    if (!backlogTitle || !backlogClientText) return;

    fetch(`${API_BASE}/api/areas/${backlogArea}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: backlogTitle,
        client: backlogClientText,
        cuit: '30-71234567-8',
        assigned_to_name: backlogAssignee,
        due_date: backlogDueDate,
        priority: backlogPriority
      })
    })
      .then(res => res.json())
      .then(() => {
        setBacklogTitle('');
        alert(`Tarea "${backlogTitle}" asignada exitosamente en el Backlog a ${backlogAssignee}.`);
      });
  };

  const filteredAudit = areaFilter === 'todas'
    ? auditData
    : auditData.filter(item => item.profile.default_area === areaFilter);

  const impositivaCount = auditData.filter(item => item.profile.default_area === 'impositiva').length;
  const laboralCount = auditData.filter(item => item.profile.default_area === 'laboral').length;
  const contableCount = auditData.filter(item => item.profile.default_area === 'contable').length;

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER SUPERVISIÓN ADMINISTRADOR CON BOTÓN RESUMEN MENSUAL */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 border border-rose-100">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Panel de Control & Supervisión Administrador</h2>
            <p className="text-xs text-slate-500">
              Auditoría de carga de horas diaria/mensual y control operativo
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* BOTÓN RESUMEN MENSUAL */}
          <button
            type="button"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md shadow-indigo-600/20 transition cursor-pointer"
            onClick={handleOpenMonthlySummary}
          >
            <FileSpreadsheet className="w-4 h-4" /> Resumen Mensual (01/07/2026 - 31/07/2026)
          </button>
        </div>
      </div>

      {/* FORMULARIO ADMIN: CARGAR TAREA EN EL BACKLOG */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Cargar Tarea al Backlog del Área
        </h3>

        <form onSubmit={handleAdminCreateBacklogTask} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Título de la Tarea</label>
            <input
              type="text"
              placeholder="ej. Auditoría Balances Anuales IGJ..."
              className="modern-input w-full text-xs"
              value={backlogTitle}
              onChange={(e) => setBacklogTitle(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Sector Área</label>
            <select
              className="modern-input w-full text-xs capitalize"
              value={backlogArea}
              onChange={(e) => setBacklogArea(e.target.value)}
            >
              <option value="impositiva">Impositiva</option>
              <option value="laboral">Laboral</option>
              <option value="contable">Contable</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Responsable</label>
            <select
              className="modern-input w-full text-xs"
              value={backlogAssignee}
              onChange={(e) => setBacklogAssignee(e.target.value)}
            >
              {profiles
                .filter(p => p.id === 'u1' || p.id === 'u2' || p.id === 'u3' || p.full_name.includes('Perfil 1') || p.full_name.includes('Perfil 2') || p.full_name.includes('Perfil 3'))
                .map(p => (
                  <option key={p.id} value={p.full_name}>
                    {p.full_name}
                  </option>
                ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] text-slate-500 font-semibold block mb-1">Cliente</label>
            <input
              type="text"
              placeholder="Escribe el cliente..."
              className="modern-input w-full text-xs"
              value={backlogClientText}
              onChange={(e) => setBacklogClientText(e.target.value)}
              required
            />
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
            <button type="submit" className="modern-btn-primary py-1.5 px-4 text-xs">
              <Plus className="w-4 h-4" /> Cargar al Backlog
            </button>
          </div>
        </form>
      </div>

      {/* SECCIÓN DE AUDITORÍA Y FILTROS POR ÁREA */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Auditoría de Horas y Fichado (Fichador & Fichero)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <button
              className={`px-3 py-1 rounded-lg border transition ${
                areaFilter === 'todas'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              onClick={() => setAreaFilter('todas')}
            >
              Todas ({auditData.length})
            </button>
            <button
              className={`px-3 py-1 rounded-lg border transition ${
                areaFilter === 'impositiva'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              onClick={() => setAreaFilter('impositiva')}
            >
              Impositiva ({impositivaCount})
            </button>
            <button
              className={`px-3 py-1 rounded-lg border transition ${
                areaFilter === 'laboral'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              onClick={() => setAreaFilter('laboral')}
            >
              Laboral ({laboralCount})
            </button>
            <button
              className={`px-3 py-1 rounded-lg border transition ${
                areaFilter === 'contable'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              onClick={() => setAreaFilter('contable')}
            >
              Contable ({contableCount})
            </button>
          </div>
        </div>

        {/* TABLA DE AUDITORÍA */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700 min-w-[750px]">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Perfil / Colaborador</th>
                <th className="p-3">Área Sector</th>
                <th className="p-3">Rol Acceso</th>
                <th className="p-3">Fichado Hoy (24/08)</th>
                <th className="p-3">Horas Hoy</th>
                <th className="p-3">Horas Mes</th>
                <th className="p-3">% Objetivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {filteredAudit.map(item => (
                <tr key={item.profile.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                      👤
                    </div>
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
                  <td className="p-3 font-extrabold text-slate-900 font-mono">{item.today_hours} hs</td>
                  <td className="p-3 font-bold text-indigo-700 font-mono">
                    {item.month_hours} / {item.target_month_hours} hs
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${item.month_percentage}%` }}></div>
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

      {/* MODAL DE RESUMEN MENSUAL JULIO 2026 (01/07/2026 A 31/07/2026) */}
      {monthlyModalOpen && monthlySummaryData && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in">
            {/* Header Modal */}
            <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600 rounded-xl text-white">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold">Informe de Resumen Mensual Operativo</h3>
                  <p className="text-xs text-slate-300 font-mono">
                    Período: {monthlySummaryData.period} (01/07/2026 a 31/07/2026)
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
                onClick={() => setMonthlyModalOpen(false)}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Body Modal Scrollable */}
            <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-6">
              {/* Selector de Perfil y KPIs */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700 uppercase">Seleccionar Perfil:</span>
                  <select
                    className="modern-input text-xs font-bold text-slate-900 py-1.5 px-3"
                    value={selectedUserForSummary}
                    onChange={(e) => handleUserChangeForSummary(e.target.value)}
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

                <div className="flex items-center gap-3 text-xs font-mono font-bold">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-lg">
                    Cumplimiento: 100% OK
                  </span>
                  <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 px-3 py-1 rounded-lg">
                    Horas Totales: {monthlySummaryData.total_worked_hours} hs
                  </span>
                </div>
              </div>

              {/* SECCIÓN 100% CUMPLIMIENTO DE 3 OBJETIVOS ESPECÍFICOS */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cumplimiento del 100% en Objetivos Específicos (Julio 2026)
                  </h4>
                  <span className="bg-emerald-600 text-white font-mono text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    3 DE 3 LOGRADOS (100%)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-1">
                  {monthlySummaryData.objectives.map(obj => (
                    <div key={obj.id} className="bg-white border border-emerald-200 rounded-xl p-3.5 flex flex-col justify-between gap-2 shadow-xs">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="text-xs font-bold text-slate-900">{obj.title}</h5>
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded font-mono">100%</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">{obj.detail}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono font-semibold text-slate-500">
                        <span>Plazo: {obj.period}</span>
                        <span className="text-emerald-600 font-bold">✓ Logrado</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECCIÓN RECUENTO DÍA A DÍA (01/07/2026 A 31/07/2026) */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" /> Control Diario: Fichar Jornada & Actividades de Fichero ({monthlySummaryData.profile?.full_name || 'Perfil'})
                </h4>

                <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-80">
                  <table className="w-full text-left text-xs text-slate-700 min-w-[700px]">
                    <thead className="bg-slate-100 text-slate-600 font-semibold sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Día Fecha</th>
                        <th className="p-2.5">Fichar Jornada</th>
                        <th className="p-2.5">Horas Fichadas</th>
                        <th className="p-2.5">Cliente</th>
                        <th className="p-2.5">Actividades de la Jornada (Fichero & Horas)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {monthlySummaryData.daily_records.map(row => (
                        <tr key={row.day_number} className={row.is_weekend ? 'bg-slate-50 text-slate-400' : 'hover:bg-indigo-50/30'}>
                          <td className="p-2.5 font-bold">{row.date_formatted}</td>
                          <td className="p-2.5">
                            {row.is_weekend ? (
                              <span className="text-slate-400 italic">Día Franco / Descanso</span>
                            ) : (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                Ingreso: {row.fichador_ingreso || row.clock_in} | Egreso: {row.fichador_egreso || row.clock_out}
                              </span>
                            )}
                          </td>
                          <td className="p-2.5 font-extrabold text-slate-900">{row.worked_hours} hs</td>
                          <td className="p-2.5 font-sans font-medium text-slate-700">{row.client}</td>
                          <td className="p-2.5 font-sans text-slate-600 text-[11px] leading-snug">
                            {row.actividades_jornada || row.activity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                className="modern-btn-primary py-2 px-5 text-xs"
                onClick={() => setMonthlyModalOpen(false)}
              >
                Cerrar Resumen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
