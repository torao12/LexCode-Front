'use client';

import React, { useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { LexisMascot } from '@/components/brand/LexisMascot';
import { RoleRequestBanner } from '@/components/student/RoleRequestBanner';
import { BadgeHex } from '@/components/brand/BadgeHex';
import { StudentRoute } from '@/types/lexcode';
import {
  ACTIVITY_LABELS,
  AREA_LABELS,
  timeAgo,
  type Group,
  type StudentDashboard,
  type TeacherComment,
} from '@/lib/learning';
import { ErrorState, Loading, Notice, useApiData, type Paged } from '@/components/ui';

interface DashboardStudentProps {
  userName: string;
  onNavigate: (route: StudentRoute) => void;
}

const card = 'bg-surface border border-line rounded-2xl p-5 sm:p-6';

/** Unirse a un grupo con el código de 8 caracteres que da el docente. */
const JoinGroup: React.FC<{ onJoined: () => void }> = ({ onJoined }) => {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await api('/groups/join', { method: 'POST', body: { inviteCode: code.trim().toUpperCase() } });
      setNotice({ kind: 'ok', text: 'Ya estás en el grupo.' });
      setCode('');
      onJoined();
    } catch (err) {
      setNotice({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={join} className="space-y-3">
      <label htmlFor="invite-code" className="block text-sm text-ink-muted">
        Escribe el código que te dio tu docente.
      </label>
      <div className="flex gap-2">
        <input
          id="invite-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={8}
          placeholder="TIID7A26"
          autoComplete="off"
          className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-surface-sunken border text-sm text-white tracking-widest uppercase placeholder-ink-subtle"
        />
        <button
          type="submit"
          disabled={busy || code.trim().length !== 8}
          className="h-10 px-4 rounded-lg bg-accent text-black text-sm font-semibold disabled:opacity-50 cursor-pointer"
        >
          Unirme
        </button>
      </div>
      {notice && <Notice kind={notice.kind} text={notice.text} />}
    </form>
  );
};

export const DashboardStudent: React.FC<DashboardStudentProps> = ({ userName, onNavigate }) => {
  const { data: d, error, loading, reload } = useApiData<StudentDashboard>('/dashboard/student');
  const groups = useApiData<Group[]>('/groups');
  const comments = useApiData<Paged<TeacherComment>>('/comments?pageSize=3');

  if (loading && !d) return <Loading />;
  if (error || !d) return <ErrorState message={error ?? 'No se pudo cargar tu inicio'} onRetry={reload} />;

  const { xp, streak, missions } = d;
  const pct = xp.nextLevelXp === null ? 100 : Math.round(((xp.total - xp.levelMinXp) / (xp.nextLevelXp - xp.levelMinXp)) * 100);
  const missionsPct = missions.total ? Math.round((missions.completed / missions.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl items-start">
      <div className="xl:col-span-8 space-y-6">
        {/* Saludo, nivel y racha */}
        <div className={`${card} flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5`}>
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-full bg-accent-soft border-2 border-accent flex items-center justify-center shrink-0">
              <LexisMascot expression="happy" animated={false} className="w-12 h-14" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-white">¡Hola de nuevo, {userName}!</h1>
              <p className="text-sm text-ink-muted mt-0.5">
                Nivel {xp.level}: {xp.levelTitle}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <div
                  className="w-full max-w-56 h-2 rounded-full bg-surface-raised overflow-hidden"
                  role="progressbar"
                  aria-label="Avance al siguiente nivel"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full bg-accent rounded-full" style={{ width: `${Math.max(2, pct)}%` }} />
                </div>
                <span className="text-xs font-semibold text-accent whitespace-nowrap">
                  {xp.nextLevelXp === null
                    ? `${xp.total.toLocaleString('es-MX')} XP · nivel máximo`
                    : `${(xp.nextLevelXp - xp.total).toLocaleString('es-MX')} XP para el nivel ${xp.level + 1}`}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-surface-sunken border border-line rounded-xl px-4 py-2.5 flex items-center gap-2.5 self-start sm:self-center">
            <Flame className="w-5 h-5 text-warning" aria-hidden="true" />
            <div>
              <div className="text-sm font-bold text-white">
                {streak.current > 0 ? `${streak.current} ${streak.current === 1 ? 'día' : 'días'}` : 'Sin racha'}
              </div>
              <div className="text-xs text-ink-subtle">
                {streak.current > 0 ? `Récord: ${streak.longest}` : 'Resuelve algo hoy'}
              </div>
            </div>
          </div>
        </div>

        {/* Lo siguiente: dilema recomendado + misiones */}
        <div className={`${card} space-y-5`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-ink-muted">Siguiente paso</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                {d.recommendedDilemma ? d.recommendedDilemma.title : 'Practica con un quiz'}
              </h2>
              {d.recommendedDilemma?.subtitle && <p className="text-sm text-ink-muted mt-1">{d.recommendedDilemma.subtitle}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-ink-muted">
                {missions.completed} de {missions.total} módulos completados
              </span>
              <span className="font-bold text-accent">{missionsPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-raised overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: `${missionsPct}%` }} />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate(d.recommendedDilemma ? 'dilemas' : 'actividades')}
              className="inline-flex items-center gap-2 bg-accent text-black font-semibold text-sm px-5 py-3 rounded-lg hover:brightness-105 cursor-pointer"
            >
              {d.recommendedDilemma ? 'Resolver el dilema' : 'Ir a actividades'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Avance por ruta */}
        <section className={card} aria-labelledby="paths-title">
          <h2 id="paths-title" className="text-base font-bold text-white">
            Tus rutas
          </h2>
          <ul className="mt-4 space-y-4">
            {d.paths.map((p) => {
              const pp = p.total ? Math.round((p.completed / p.total) * 100) : 0;
              return (
                <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 items-center">
                  <span className="text-sm text-white">
                    {p.title} <span className="text-ink-subtle">· {AREA_LABELS[p.area]}</span>
                  </span>
                  <span className="text-sm text-ink-muted tabular-nums">
                    {p.completed}/{p.total}
                  </span>
                  <div className="col-span-2 h-1.5 rounded-full bg-surface-raised overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${pp}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className={`${card} flex flex-col justify-between gap-5`}>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Actividades</h3>
              <p className="text-sm text-ink-muted leading-relaxed">Quizzes, memorama y completa la frase.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('actividades')}
              className="w-full h-11 rounded-lg bg-surface-raised border border-line text-sm font-semibold text-white hover:border-accent cursor-pointer"
            >
              Ir a actividades
            </button>
          </div>
          <div className={`${card} flex flex-col justify-between gap-5`}>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Glosario y Lexis</h3>
              <p className="text-sm text-ink-muted leading-relaxed">Busca conceptos o pregúntale a Lexis.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('glosario')}
                className="h-11 rounded-lg bg-surface-raised border border-line text-sm font-semibold text-white hover:border-accent cursor-pointer"
              >
                Glosario
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chatbot')}
                className="h-11 rounded-lg bg-surface-raised border border-line text-sm font-semibold text-accent hover:border-accent cursor-pointer"
              >
                Preguntar a Lexis
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 space-y-6">
        {/* Grupo y avisos del docente */}
        <section className={`${card} space-y-4`} aria-labelledby="group-title">
          <h2 id="group-title" className="text-base font-bold text-white">
            Tu grupo
          </h2>
          {groups.data?.length ? (
            <>
              <p className="text-sm text-ink-soft">
                {groups.data.map((g) => g.name).join(', ')}
                {groups.data[0]?.subject && <span className="text-ink-muted"> · {groups.data[0].subject}</span>}
              </p>
              {comments.data?.items.length ? (
                <ul className="space-y-3">
                  {comments.data.items.map((c) => (
                    <li key={c.id} className="border-l-2 border-accent pl-3">
                      <p className="text-sm text-white leading-relaxed">{c.body}</p>
                      <p className="text-xs text-ink-subtle mt-1">{timeAgo(c.created_at)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">Tu docente aún no te ha dejado comentarios.</p>
              )}
            </>
          ) : (
            <JoinGroup
              onJoined={() => {
                groups.reload();
                comments.reload();
              }}
            />
          )}
        </section>

        <section className={`${card} space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Insignias recientes</h2>
            <button
              type="button"
              onClick={() => onNavigate('insignias')}
              className="text-sm font-semibold text-accent hover:underline px-2 py-2 -mr-2 cursor-pointer"
            >
              Ver todas
            </button>
          </div>
          {d.recentBadges.length ? (
            <div className="grid grid-cols-2 gap-4">
              {d.recentBadges.map((b) => (
                <div key={b.code} className="bg-surface-sunken border border-line rounded-xl p-4 flex flex-col items-center">
                  <BadgeHex badge={{ id: b.code, title: b.title, earned: true, theme: 'yellow' }} size="sm" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">Termina tu primer quiz para ganar tu primera insignia.</p>
          )}
        </section>

        <RoleRequestBanner />

        <section className={`${card} space-y-4`}>
          <h2 className="text-base font-bold text-white">Actividad reciente</h2>
          {d.recentActivity.length ? (
            <ul className="divide-y divide-line">
              {d.recentActivity.map((a, i) => (
                <li key={`${a.finishedAt}-${i}`} className="py-3 first:pt-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{a.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {ACTIVITY_LABELS[a.activity]} · {timeAgo(a.finishedAt)}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold shrink-0 ${a.xp >= 0 ? 'text-success' : 'text-danger'}`}>
                    {a.xp >= 0 ? `+${a.xp}` : a.xp} XP
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Aquí verás tus últimos quizzes y dilemas.</p>
          )}
        </section>
      </div>
    </div>
  );
};
