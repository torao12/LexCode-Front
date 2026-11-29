'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from '@/lib/session';
import { INITIAL_TEACHER_MODULES, INITIAL_TEACHER_STUDENTS } from '@/data/mockLexCode';
import type { TeacherModule, TeacherStudent } from '@/types/lexcode';

interface TeacherDataValue {
  students: TeacherStudent[];
  modules: TeacherModule[];
  addStudent: (student: Omit<TeacherStudent, 'id'>) => void;
  addModule: (mod: TeacherModule) => void;
  updateModule: (mod: TeacherModule) => void;
  deleteModule: (id: string) => void;
}

const TeacherDataContext = createContext<TeacherDataValue | null>(null);

/**
 * Alumnos y módulos del docente. Mientras no exista el backend de docente (Persona B)
 * son datos de ejemplo guardados en este navegador.
 */
export function TeacherDataProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useSession();
  const key = `lexcode_teacher_data_v2_${profile?.id ?? 'guest'}`;
  const [students, setStudents] = useState<TeacherStudent[]>(INITIAL_TEACHER_STUDENTS);
  const [modules, setModules] = useState<TeacherModule[]>(INITIAL_TEACHER_MODULES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const data = JSON.parse(raw) as { students?: TeacherStudent[]; modules?: TeacherModule[] };
        // Carga inicial desde el almacenamiento local (no existe en el servidor).
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(data.students)) setStudents(data.students);
        if (Array.isArray(data.modules)) setModules(data.modules);
      }
    } catch {
      // Sin almacenamiento: se usan los datos de ejemplo.
    } finally {
      setReady(true);
    }
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify({ students, modules }));
    } catch {
      // Sin almacenamiento.
    }
  }, [ready, key, students, modules]);

  const value: TeacherDataValue = {
    students,
    modules,
    addStudent: (s) => setStudents((prev) => [...prev, { ...s, id: `s-${prev.length + 1}-${s.matricula}` }]),
    addModule: (m) => setModules((prev) => [...prev, m]),
    updateModule: (m) => setModules((prev) => prev.map((x) => (x.id === m.id ? m : x))),
    deleteModule: (id) => setModules((prev) => prev.filter((x) => x.id !== id)),
  };

  return <TeacherDataContext.Provider value={value}>{children}</TeacherDataContext.Provider>;
}

export function useTeacherData(): TeacherDataValue {
  const ctx = useContext(TeacherDataContext);
  if (!ctx) throw new Error('useTeacherData debe usarse dentro de TeacherDataProvider');
  return ctx;
}
