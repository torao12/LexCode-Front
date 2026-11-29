'use client';

import React, { useEffect, useState } from 'react';
import {
  Flame,
  ArrowRight,
  Shield,
  Landmark,
  Lock,
  ClipboardCheck,
  GitBranch,
  BookOpen,
} from 'lucide-react';
import { LexisMascot } from '@/components/brand/LexisMascot';
import { BadgeHex } from '@/components/brand/BadgeHex';
import { BADGES_LIST, INITIAL_DILEMAS } from '@/data/mockLexCode';
import { StudentRoute } from '@/types/lexcode';
import { levelInfo, type FullProfile } from '@/lib/types';
import { api } from '@/lib/api';

interface DashboardStudentProps {
  userName: string;
  xp: number;
  completedDilemaIds?: string[];
  completedActivities?: string[];
  onNavigate: (route: StudentRoute) => void;
}

export const DashboardStudent: React.FC<DashboardStudentProps> = ({
  userName,
  xp,
  completedDilemaIds = [],
  completedActivities = [],
  onNavigate,
}) => {
  const firstName = userName.split(' ')[0] || '';
  const lvl = levelInfo(xp);
  const [streakDays, setStreakDays] = useState<number | null>(null);

  useEffect(() => {
    api<FullProfile>('/profile')
      .then((p) => setStreakDays(p.current_streak ?? 0))
      .catch(() => setStreakDays(null));
  }, []);
  const activityGroups = ['memorama', 'cloze', 'quiz'];
  const activitiesDone = activityGroups.filter((g) =>
    g === 'quiz' ? completedActivities.some((id) => id.startsWith('quiz-')) : completedActivities.includes(g),
  ).length;
  const completedMissions = completedDilemaIds.length + activitiesDone;
  const totalMissions = INITIAL_DILEMAS.length + activityGroups.length;
  const missionsPct = Math.round((completedMissions / totalMissions) * 100);

  const earnedPreview = BADGES_LIST.filter((b) => b.earned).slice(0, 2);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 max-w-7xl items-start">
      <div className="xl:col-span-8 space-y-6">
        <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-full bg-[#0A1E1D] border-2 border-[#00FFEF] flex items-center justify-center shrink-0">
              <LexisMascot expression="happy" animated={false} className="w-12 h-14" />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-white">¡Hola de nuevo, {firstName}!</h1>
              <p className="text-sm text-[#A3A3A3] mt-0.5">
                Nivel {lvl.level}: {lvl.title}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <div
                  className="w-full max-w-56 h-2 rounded-full bg-[#242424] overflow-hidden"
                  role="progressbar"
                  aria-label={`Avance al nivel ${lvl.level + 1}`}
                  aria-valuenow={lvl.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full bg-[#00FFEF] rounded-full" style={{ width: `${Math.max(2, lvl.pct)}%` }} />
                </div>
                <span className="text-xs font-semibold text-[#00FFEF] whitespace-nowrap">
                  {lvl.next === null
                    ? `${xp.toLocaleString('es-MX')} XP · nivel máximo`
                    : `${lvl.remaining.toLocaleString('es-MX')} XP para el nivel ${lvl.level + 1}`}
                </span>
              </div>
            </div>
          </div>

          {streakDays !== null && (
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl px-4 py-2.5 flex items-center gap-2.5 self-start sm:self-center">
            <Flame className="w-5 h-5 text-[#FFB020]" aria-hidden="true" />
            <div>
              {streakDays > 0 ? (
                <>
                  <div className="text-sm font-bold text-white">
                    {streakDays} {streakDays === 1 ? 'día' : 'días'}
                  </div>
                  <div className="text-xs text-[#8A8A8A]">de racha</div>
                </>
              ) : (
                <>
                  <div className="text-sm font-bold text-white">Sin racha</div>
                  <div className="text-xs text-[#8A8A8A]">Resuelve algo hoy</div>
                </>
              )}
            </div>
          </div>
          )}
        </div>

        <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#A3A3A3]">Tu módulo actual</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                Ética Profesional y Protección de Datos
              </h2>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#002A28] text-[#00FFEF] shrink-0">
              {completedMissions === totalMissions ? 'Completado' : completedMissions > 0 ? 'En progreso' : 'Por empezar'}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
            Aprende a aplicar la LFPDPPP, el aviso de privacidad y los principios de ética en el desarrollo de software mediante casos reales y simulaciones.
          </p>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#A3A3A3]">
                {completedMissions} de {totalMissions} misiones completadas (4 dilemas y 3 actividades)
              </span>
              <span className="font-bold text-[#00FFEF]">{missionsPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#242424] overflow-hidden">
              <div
                className="h-full bg-[#00FFEF] rounded-full"
                style={{ width: `${missionsPct}%` }}
              />
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('dilemas')}
              className="inline-flex items-center gap-2 bg-[#00FFEF] text-black font-bold text-xs px-5 py-3 rounded-xl hover:brightness-105 transition cursor-pointer"
            >
              <span>Continuar aprendiendo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Actividades</h3>
              <p className="text-xs text-[#A3A3A3] leading-relaxed">
                Pon a prueba tus conocimientos con memorama, completar frases y quizzes contra reloj.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('actividades')}
              className="w-full h-11 rounded-xl bg-[#181818] border border-[#282828] text-xs font-bold text-white hover:border-[#00FFEF] hover:text-[#00FFEF] transition cursor-pointer"
            >
              Ir a actividades
            </button>
          </div>

          <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Glosario y Lexis</h3>
              <p className="text-xs text-[#A3A3A3] leading-relaxed">
                Busca conceptos legales o pregúntale a Lexis tus dudas de ética y ciberseguridad.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('glosario')}
                className="h-11 rounded-xl bg-[#181818] border border-[#282828] text-xs font-bold text-white hover:border-[#00FFEF] transition cursor-pointer"
              >
                Glosario
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chatbot')}
                className="h-11 rounded-xl bg-[#181818] border border-[#282828] text-xs font-bold text-[#00FFEF] hover:bg-[#002A28]/50 transition cursor-pointer"
              >
                Preguntar a Lexis
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 space-y-6">
        <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Insignias recientes</h2>
            <button
              type="button"
              onClick={() => onNavigate('insignias')}
              className="text-xs font-semibold text-[#00FFEF] hover:underline inline-flex items-center gap-1 cursor-pointer px-2 py-2 -mr-2"
            >
              <span>Ver todas</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            {earnedPreview.map((badge) => (
              <div
                key={badge.id}
                className="bg-[#0B0B0B] border border-[#1E1E1E] rounded-xl p-4 flex flex-col items-center text-center"
              >
                <BadgeHex badge={badge} size="sm" />
              </div>
            ))}
          </div>

        </div>

        <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Ruta de dilemas</h2>
            <span className="text-xs font-bold text-[#00FFEF]">
              {completedDilemaIds.length} / {INITIAL_DILEMAS.length}
            </span>
          </div>

          <div className="space-y-3">
            {INITIAL_DILEMAS.map((d, idx) => {
              const isDone = completedDilemaIds.includes(d.id);
              const isUnlocked =
                idx === 0 || completedDilemaIds.includes(INITIAL_DILEMAS[idx - 1].id);
              const Icon =
                idx === 0
                  ? Shield
                  : idx === 1
                    ? Landmark
                    : idx === 2
                      ? ClipboardCheck
                      : idx === 3
                        ? GitBranch
                        : idx === 4
                          ? BookOpen
                          : Lock;

              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onNavigate('dilemas')}
                  className={`w-full rounded-xl px-4 py-3 border text-left flex items-center justify-between gap-3 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isDone
                      ? 'bg-[#002A28]/35 border-[#00FFEF]/50 text-white'
                      : 'bg-[#0B0B0B] border-[#1E1E1E] text-[#D4D4D4] hover:border-[#333333]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-[#00FFEF] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold truncate">{d.title}</span>
                  </div>
                  <span
                    className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${
                      isDone ? 'text-[#2EE59D]' : isUnlocked ? 'text-[#00FFEF]' : 'text-[#8A8A8A]'
                    }`}
                  >
                    {isDone ? '✔ Completado' : isUnlocked ? 'Disponible' : (<><Lock className="w-3 h-3" aria-hidden="true" /> Bloqueado</>)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
