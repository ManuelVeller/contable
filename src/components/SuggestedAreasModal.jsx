import React from 'react';
import { X, Sparkles, Calendar, Scale, Receipt, FolderKanban } from 'lucide-react';

export default function SuggestedAreasModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const suggestions = [
    {
      title: '1. Vencimientos & Calendario Fiscal (AFIP/ARCA/Rentas)',
      icon: <Calendar className="w-6 h-6 text-amber-400" />,
      badge: 'CRÍTICO',
      description: 'Control de fechas límite de presentaciones de declaraciones juradas de IVA, Ingresos Brutos (Convenio Multilateral), Ganancias y CITI Compras/Ventas.'
    },
    {
      title: '2. Societario, Legal & Libros Contables',
      icon: <Scale className="w-6 h-6 text-purple-400" />,
      badge: 'RECOMENDADO',
      description: 'Constitución de sociedades ante IGJ/DPPJ, actas de asamblea, estatutos sociales, rúbrica de libros y aumentos de capital.'
    },
    {
      title: '3. Facturación de Honorarios & Cobranzas',
      icon: <Receipt className="w-6 h-6 text-emerald-400" />,
      badge: 'ADMINISTRATIVO',
      description: 'Gestión de abonos mensuales cobrados a clientes del estudio contable, liquidación de honorarios y seguimiento de mora.'
    },
    {
      title: '4. Gestoría, Claves & Legajo Digital de Clientes',
      icon: <FolderKanban className="w-6 h-6 text-blue-400" />,
      badge: 'ORGANIZACIÓN',
      description: 'Repositorio seguro con Clave Fiscal AFIP, CUIT/CUIL, constancias de inscripción, apoderamientos y documentación de clientes.'
    }
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-6 h-6 text-amber-400" />
          <h2 className="text-xl font-bold text-white">Sugerencias de Áreas para el Estudio Contable</h2>
        </div>

        <p className="text-xs text-slate-300 mb-6">
          Actualmente integraste las 3 áreas centrales (<strong>Impositiva/Fiscal</strong>, <strong>Laboral/Sueldos</strong>, y <strong>Contable/Auditoría</strong>). Para cubrir la totalidad de las operaciones de una empresa contable moderna en Argentina/LATAM, sugerimos contemplar:
        </p>

        <div className="flex flex-col gap-3">
          {suggestions.map((s, idx) => (
            <div key={idx} className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
              <div className="p-2 bg-slate-800 rounded-lg shrink-0">{s.icon}</div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{s.title}</h4>
                  <span className="text-[9px] font-extrabold px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                    {s.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{s.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn-primary text-xs">
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
