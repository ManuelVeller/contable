import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Seleccionar...',
  icon: Icon
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 shadow-sm rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-2 transition duration-150 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        {Icon && <Icon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
        <span>{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 min-w-[220px] bg-white border border-slate-200 rounded-xl shadow-xl p-1 z-50 animate-in fade-in duration-150">
          {options.map((opt) => (
            <div
              key={opt.value}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition duration-150 ${
                opt.value === value ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
              }`}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.icon && <opt.icon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              <span className="flex-1">{opt.label}</span>
              {opt.value === value && <Check className="w-3.5 h-3.5 text-indigo-600" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
