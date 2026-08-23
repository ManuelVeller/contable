import React from 'react';
import { Clock, TrendingUp, CalendarCheck, Award } from 'lucide-react';

export default function MonthlyHoursWidget({ stats }) {
  const {
    total_worked_hours = 0,
    target_monthly_hours = 160,
    percentage_completed = 0,
    completed_days_count = 0,
    month = '2026-08'
  } = stats || {};

  return (
    <div className="glass-card flex flex-col justify-between relative overflow-hidden">
      {/* Glow Accent Background */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/20 rounded-full blur-2xl"></div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
              <Clock className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-300">Horas Trabajadas</h3>
              <p className="text-xs text-slate-400">Mes: {month} (Agosto 2026)</p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
            {percentage_completed}% Objetivo
          </span>
        </div>

        {/* Counter Big Display */}
        <div className="my-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-white tracking-tight">
            {total_worked_hours}
          </span>
          <span className="text-lg text-slate-400 font-medium">/ {target_monthly_hours} hs</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, percentage_completed)}%` }}
          ></div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="text-xs text-slate-400">Días Completados</div>
            <div className="text-sm font-bold text-white">{completed_days_count} días</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          <div>
            <div className="text-xs text-slate-400">Promedio Diario</div>
            <div className="text-sm font-bold text-white">
              {completed_days_count > 0 ? (total_worked_hours / completed_days_count).toFixed(1) : 0} hs/día
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
