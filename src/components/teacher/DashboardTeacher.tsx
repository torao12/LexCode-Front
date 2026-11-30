'use client';

import React, { useState } from 'react';
import { TeacherRoute } from '@/types/lexcode';
import { ACTIVITY_LABELS, timeAgo, type TeacherDashboard } from '@/lib/learning';
import { EmptyState, ErrorState, Loading, qs, useApiData } from '@/components/ui';

interface DashboardTeacherProps {
  onNavigateTeacher: (route: TeacherRoute) => void;
}

const card = 'bg-surface border border-line rounded-2xl p-4 sm:p-6';

export const DashboardTeacher: React.FC<DashboardTeacherProps> = ({ onNavigateTeacher }) => {
  const [groupId, setGroupId] = useState('');
  const { data: d, error, loading, reload } = useApiData<TeacherDashboard>(`/dashboard/teacher${qs({ groupId })}`);

  if (loading && !d) return <Loading />;
  if (error || !d) return <ErrorState message={error ?? 'No se pudo cargar el panel'} onRetry={reload} />;

  const avg = d.groupAverage.current;
  const delta = d.groupAverage.delta;
  const maxStarted = Math.max(1, ...d.progressChart.map((m) => m.started));
  const activeGroups = d.groups.filter((g) => g.isActive);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Tu grupo</h1>
        {activeGroups.length > 1 && (
          <select
            aria-label="Grupo"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="h-10 px-3 rounded-lg bg-surface-sunken border text-sm text-white"
          >
            <option value="">Todos mis grupos</option>
            {activeGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {!d.groups.length ? (
        <div className={`${card} space-y-4`}>
          <p className="text-base text-white">Todavía no tienes grupos.</p>
          <p className="text-sm text-ink-muted">Crea uno y comparte su código con tus alumnos para ver aquí su avance.</p>
          <button
            type="button"
            onClick={() => onNavigateTeacher('alumnos')}
            className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold cursor-pointer"
          >
            Crear grupo
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => onNavigateTeacher('alumnos')}
              className={`${card} text-left hover:border-accent/60 transition-colors cursor-pointer`}
            >
              <div className="text-sm text-ink-muted">Alumnos</div>
              <div className="text-3xl font-bold text-white mt-2">{d.studentCount}</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTeacher('modulos')}
              className={`${card} text-left hover:border-accent/60 transition-colors cursor-pointer`}
            >
              <div className="text-sm text-ink-muted">Módulos publicados</div>
              <div className="text-3xl font-bold text-white mt-2">{d.publishedModules}</div>
            </button>
            <div className={card}>
              <div className="text-sm text-ink-muted">Promedio del grupo</div>
              <div className="text-3xl font-bold text-accent mt-2">{avg === null ? '—' : avg.toFixed(1)}</div>
              {delta !== null && (
                <div className={`text-xs mt-1 ${delta >= 0 ? 'text-success' : 'text-danger'}`}>
                  {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)} vs. semana anterior
                </div>
              )}
            </div>
            <div className={card}>
              <div className="text-sm text-ink-muted">Entregas por revisar</div>
              <div className="text-3xl font-bold text-white mt-2">{d.pendingReview}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className={`lg:col-span-8 ${card}`} aria-labelledby="progress-title">
              <h2 id="progress-title" className="text-base font-bold text-white">
                Avance por módulo
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Alumnos que empezaron cada módulo y cuántos lo terminaron.
              </p>
              <div className="mt-4 flex gap-4 text-xs text-ink-muted" aria-hidden="true">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-line-strong" /> Empezaron
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-accent" /> Terminaron
                </span>
              </div>
              <ul className="mt-4 space-y-3.5">
                {d.progressChart.map((m) => (
                  <li key={m.moduleId} className="grid grid-cols-[minmax(0,12rem)_1fr_4.5rem] items-center gap-3">
                    <span className="text-sm text-white truncate" title={`${m.pathTitle} · ${m.moduleTitle}`}>
                      {m.moduleTitle}
                    </span>
                    <div className="relative h-3 rounded-full bg-surface-raised">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-line-strong"
                        style={{ width: `${(m.started / maxStarted) * 100}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-accent"
                        style={{ width: `${(m.completed / maxStarted) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-ink-muted text-right tabular-nums">
                      {m.completed}/{m.started}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`lg:col-span-4 ${card} space-y-4`}>
              <h2 className="text-base font-bold text-white">Últimas entregas</h2>
              {d.recentSubmissions.length ? (
                <ul className="divide-y divide-line">
                  {d.recentSubmissions.map((r) => (
                    <li key={r.attemptId} className="py-3 first:pt-0 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{r.fullName}</div>
                        <div className="text-xs text-ink-muted mt-0.5">
                          {ACTIVITY_LABELS[r.activity]}: {r.activityTitle}
                          {r.score !== null && ` · ${Number(r.score).toFixed(0)}`}
                        </div>
                      </div>
                      <span className="text-xs text-ink-muted shrink-0">{timeAgo(r.finishedAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState message="Aún no hay entregas." />
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
