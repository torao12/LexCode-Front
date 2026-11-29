'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTeacherData } from '@/lib/teacher-data';
import { TEACHER_PATHS } from '@/lib/routes';
import { DashboardTeacher } from '@/components/teacher/DashboardTeacher';
import { AlumnosView } from '@/components/teacher/AlumnosView';
import { ModulosView } from '@/components/teacher/ModulosView';

export function TeacherInicio() {
  const d = useTeacherData();
  const router = useRouter();
  return (
    <DashboardTeacher
      students={d.students}
      modulesCount={d.modules.length}
      onNavigateTeacher={(r) => router.push(TEACHER_PATHS[r])}
    />
  );
}

export function TeacherAlumnos() {
  const d = useTeacherData();
  return <AlumnosView students={d.students} onAddStudent={d.addStudent} />;
}

export function TeacherModulos() {
  const d = useTeacherData();
  return (
    <ModulosView
      modules={d.modules}
      onAddModule={d.addModule}
      onUpdateModule={d.updateModule}
      onDeleteModule={d.deleteModule}
    />
  );
}
