'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { TEACHER_PATHS } from '@/lib/routes';
import { DashboardTeacher } from '@/components/teacher/DashboardTeacher';
import { AlumnosView } from '@/components/teacher/AlumnosView';
import { ContenidoView } from '@/components/teacher/ContenidoView';

export function TeacherInicio() {
  const router = useRouter();
  return <DashboardTeacher onNavigateTeacher={(r) => router.push(TEACHER_PATHS[r])} />;
}

export function TeacherAlumnos() {
  return <AlumnosView />;
}

export function TeacherModulos() {
  return <ContenidoView />;
}
