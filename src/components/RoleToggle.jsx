import React, { useState, useRef, useEffect } from 'react';
import { STUDENT_PRESETS } from '../data/mockData';
import { ChevronDown, ShieldCheck, GraduationCap, Users } from 'lucide-react';

/**
 * Compact role switcher dropdown displayed in the navbar.
 * Shows: "Login sebagai: Mahasiswa / Admin"
 * Allows switching student preset while in student mode.
 */
export function RoleToggle({ role, setRole, studentPreset, setStudentPreset }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all text-xs font-medium text-slate-700 shadow-xs cursor-pointer"
      >
        {role === 'admin' ? (
          <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
        ) : (
          <GraduationCap className="w-3.5 h-3.5 text-slate-600" />
        )}
        <span>
          <span className="text-slate-400 font-normal">Login sebagai: </span>
          <span className="text-slate-900 font-semibold">
            {role === 'admin' ? 'Admin' : studentPreset.studentName.split(' ')[0]}
          </span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          {/* Admin option */}
          <div className="p-2 border-b border-slate-100">
            <button
              onClick={() => { setRole('admin'); setOpen(false); }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs transition-all cursor-pointer ${
                role === 'admin' ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${role === 'admin' ? 'bg-white/10' : 'bg-slate-100'}`}>
                <ShieldCheck className={`w-4 h-4 ${role === 'admin' ? 'text-emerald-400' : 'text-slate-600'}`} />
              </div>
              <div className="text-left">
                <div className="font-semibold">Admin Panel</div>
                <div className={`text-[11px] ${role === 'admin' ? 'text-slate-300' : 'text-slate-400'}`}>
                  Petugas Keuangan / Operator VM3
                </div>
              </div>
              {role === 'admin' && <span className="ml-auto text-[10px] font-bold text-emerald-300">AKTIF</span>}
            </button>
          </div>

          {/* Student presets */}
          <div className="p-2">
            <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <GraduationCap className="w-3 h-3" /> Mahasiswa (via VM1)
            </div>
            {STUDENT_PRESETS.map((p, idx) => {
              const isActive = role === 'student' && studentPreset.studentId === p.studentId;
              return (
                <button
                  key={p.studentId}
                  onClick={() => { setRole('student'); setStudentPreset(p); setOpen(false); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs transition-all cursor-pointer ${
                    isActive ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${isActive ? 'bg-white/10 text-emerald-300' : 'bg-slate-100 text-slate-600'}`}>
                    {p.studentName.charAt(0)}
                  </div>
                  <div className="text-left min-w-0">
                    <div className="font-semibold truncate">{p.studentName}</div>
                    <div className={`text-[11px] font-mono truncate ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                      {p.studentId} • {p.studyProgram}
                    </div>
                  </div>
                  {isActive && <span className="ml-auto text-[10px] font-bold text-emerald-300 shrink-0">AKTIF</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
