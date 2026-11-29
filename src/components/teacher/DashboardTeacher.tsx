'use client';

import React from 'react';
import { TeacherRoute, TeacherStudent } from '@/types/lexcode';

interface DashboardTeacherProps {
  students: TeacherStudent[];
  modulesCount: number;
  onNavigateTeacher: (route: TeacherRoute) => void;
}

const RECENT = [
  { name: 'Diana Hernández', activity: 'Módulo 3: simulación de dilema', when: 'Hace 10 min' },
  { name: 'Kevin Morales', activity: 'Cuestionario de normativa', when: 'Hace 25 min' },
  { name: 'Sofía Ramírez', activity: 'Módulo 2: glosario técnico', when: 'Hace 1 h' },
];

export const DashboardTeacher: React.FC<DashboardTeacherProps> = ({
  students,
  modulesCount,
  onNavigateTeacher,
}) => {
  const average = students.length
    ? students.reduce((sum, s) => sum + s.average, 0) / students.length
    : 0;
  const pending = students.filter((s) => s.status === 'Pendiente').length;
  const ranked = [...students].sort((a, b) => b.average - a.average);

  const kpiClass =
    'bg-[#111111] border border-[#242424] rounded-2xl p-4 sm:p-6 text-left';

  return (
    <div className="max-w-6xl space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Tu grupo</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => onNavigateTeacher('alumnos')}
          className={`${kpiClass} hover:border-[#00FFEF]/60 transition-colors cursor-pointer`}
        >
          <div className="text-sm text-[#A3A3A3]">Alumnos</div>
          <div className="text-3xl font-bold text-white mt-2">{students.length}</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTeacher('modulos')}
          className={`${kpiClass} hover:border-[#00FFEF]/60 transition-colors cursor-pointer`}
        >
          <div className="text-sm text-[#A3A3A3]">Módulos</div>
          <div className="text-3xl font-bold text-white mt-2">{modulesCount}</div>
        </button>

        <div className={kpiClass}>
          <div className="text-sm text-[#A3A3A3]">Promedio del grupo</div>
          <div className="text-3xl font-bold text-[#00FFEF] mt-2">{average.toFixed(1)}</div>
        </div>

        <div className={kpiClass}>
          <div className="text-sm text-[#A3A3A3]">Pendientes de activar</div>
          <div className="text-3xl font-bold text-white mt-2">{pending}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-[#111111] border border-[#242424] rounded-2xl p-4 sm:p-6">
          <h2 className="text-base font-bold text-white">Promedio por alumno</h2>
          <p className="text-sm text-[#A3A3A3] mt-1">Escala de 0 a 100. La línea marca el promedio del grupo.</p>

          <div className="mt-5 space-y-3" role="list">
            {ranked.map((s) => (
              <div key={s.id} role="listitem" className="grid grid-cols-[minmax(0,9rem)_1fr_3rem] items-center gap-3">
                <span className="text-sm text-white truncate">{s.name}</span>
                <div className="relative h-3 rounded-full bg-[#1E1E1E]">
                  <div
                    className={`h-full rounded-full ${s.average >= average ? 'bg-[#00FFEF]' : 'bg-[#5A5A5A]'}`}
                    style={{ width: `${s.average}%` }}
                  />
                  <span
                    className="absolute -top-1 -bottom-1 w-px bg-white/70"
                    style={{ left: `${average}%` }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-sm font-semibold text-white text-right tabular-nums">{s.average.toFixed(1)}</span>
              </div>
            ))}
            {ranked.length === 0 && <p className="text-sm text-[#A3A3A3]">Aún no hay alumnos en tu grupo.</p>}
          </div>
        </section>

        <section className="lg:col-span-4 bg-[#111111] border border-[#242424] rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Últimas entregas</h2>
          <ul className="divide-y divide-[#1D1D1D]">
            {RECENT.map((r) => (
              <li key={r.name} className="py-3 first:pt-0 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{r.name}</div>
                  <div className="text-xs text-[#A3A3A3] mt-0.5">{r.activity}</div>
                </div>
                <span className="text-xs text-[#A3A3A3] shrink-0">{r.when}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
