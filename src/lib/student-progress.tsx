'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useSession } from '@/lib/session';
import { loadSession } from '@/lib/api';
import {
  fetchRemoteProgress,
  syncActivityCompletion,
  syncDilemaCompletion,
  syncQuizCompletion,
  type StudentProgressSnapshot,
} from '@/lib/progress';

interface StudentProgressValue {
  /** XP total: el del perfil más lo ganado en esta sesión. */
  xp: number;
  completedDilemaIds: string[];
  completedActivities: string[];
  updateXp: (delta: number) => void;
  completeDilema: (dilemaId: string, isCorrect: boolean) => void;
  completeActivity: (activityId: string) => void;
}

const StudentProgressContext = createContext<StudentProgressValue | null>(null);

/**
 * Progreso del alumno (XP de la sesión, dilemas y actividades completadas).
 * Vive en el layout de /alumno para que no se pierda al cambiar de ruta; se guarda
 * en este navegador y se sincroniza con el backend cuando hay sesión.
 */
export function StudentProgressProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useSession();
  const [xpDelta, setXpDelta] = useState(0);
  const [completedDilemaIds, setCompletedDilemaIds] = useState<string[]>([]);
  const [completedActivities, setCompletedActivities] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const storageKey = `lexcode_student_progress_v1_${profile?.id ?? 'guest'}`;

  const applyRemote = useCallback(
    (snap: StudentProgressSnapshot) => {
      if (Array.isArray(snap.completedDilemaIds)) setCompletedDilemaIds(snap.completedDilemaIds);
      if (Array.isArray(snap.completedActivities)) setCompletedActivities(snap.completedActivities);
      if (typeof snap.xpTotal === 'number' && profile) setXpDelta(snap.xpTotal - (profile.xp_total ?? 0));
      else if (typeof snap.xpDelta === 'number') setXpDelta(snap.xpDelta);
    },
    [profile],
  );

  useEffect(() => {
    let active = true;
    try {
      const raw = localStorage.getItem(storageKey) ?? localStorage.getItem('lexcode_student_progress_v1');
      const data = raw
        ? (JSON.parse(raw) as { xpDelta?: number; completedDilemaIds?: string[]; completedActivities?: string[] })
        : {};
      // Carga inicial desde el almacenamiento local (no existe en el servidor).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setXpDelta(typeof data.xpDelta === 'number' ? data.xpDelta : 0);
      setCompletedDilemaIds(Array.isArray(data.completedDilemaIds) ? data.completedDilemaIds : []);
      setCompletedActivities(Array.isArray(data.completedActivities) ? data.completedActivities : []);
    } catch {
      // Almacenamiento no disponible: se empieza vacío.
    } finally {
      setReady(true);
    }
    if (profile && loadSession()) {
      void fetchRemoteProgress().then((remote) => {
        if (active && remote) applyRemote(remote);
      });
    }
    return () => {
      active = false;
    };
  }, [storageKey, profile, applyRemote]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ xpDelta, completedDilemaIds, completedActivities }));
    } catch {
      // Sin almacenamiento: el progreso vive solo en memoria.
    }
  }, [ready, storageKey, xpDelta, completedDilemaIds, completedActivities]);

  const completeDilema = (dilemaId: string, isCorrect: boolean) => {
    if (!isCorrect) return;
    setCompletedDilemaIds((prev) => (prev.includes(dilemaId) ? prev : [...prev, dilemaId]));
    if (profile && loadSession()) {
      void syncDilemaCompletion({ dilemaId, isCorrect, xpDelta }).then((remote) => {
        if (remote) applyRemote(remote);
      });
    }
  };

  const completeActivity = (activityId: string) => {
    setCompletedActivities((prev) => (prev.includes(activityId) ? prev : [...prev, activityId]));
    if (profile && loadSession()) {
      const req = activityId.startsWith('quiz-')
        ? syncQuizCompletion({ moduleId: activityId.replace(/^quiz-/, ''), xpDelta })
        : syncActivityCompletion({ activityId, xpDelta });
      void req.then((remote) => {
        if (remote) applyRemote(remote);
      });
    }
  };

  const value: StudentProgressValue = {
    xp: Math.max(0, (profile?.xp_total ?? 0) + xpDelta),
    completedDilemaIds,
    completedActivities,
    updateXp: (delta) => setXpDelta((prev) => prev + delta),
    completeDilema,
    completeActivity,
  };

  return <StudentProgressContext.Provider value={value}>{children}</StudentProgressContext.Provider>;
}

export function useStudentProgress(): StudentProgressValue {
  const ctx = useContext(StudentProgressContext);
  if (!ctx) throw new Error('useStudentProgress debe usarse dentro de StudentProgressProvider');
  return ctx;
}
