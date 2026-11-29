'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, UserPlus, X } from 'lucide-react';
import { TeacherStudent } from '@/types/lexcode';
import { apiRequest, getAccessToken } from '@/lib/apiClient';

interface AlumnosViewProps {
  students: TeacherStudent[];
  onSyncStudents?: (list: TeacherStudent[]) => void;
  onAddStudent: (student: Omit<TeacherStudent, 'id'>) => void;
}

interface RawAdminUser {
  id?: string;
  fullName?: string;
  full_name?: string;
  name?: string;
  email?: string;
  student_number?: string | null;
  matricula?: string;
  major?: string | null;
  semester?: number | null;
  xp_total?: number;
  level?: number;
  status?: string;
  role?: string;
}

interface AdminUsersApiResponse {
  items?: RawAdminUser[];
  users?: RawAdminUser[];
  data?:
    | RawAdminUser[]
    | {
        items?: RawAdminUser[];
        users?: RawAdminUser[];
      };
}

export const AlumnosView: React.FC<AlumnosViewProps> = ({
  students,
  onSyncStudents,
  onAddStudent,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('Todos');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [statusFeedback, setStatusFeedback] = useState<string>('');

  const [newName, setNewName] = useState<string>('');
  const [newMatricula, setNewMatricula] = useState<string>('');
  const [newGroup, setNewGroup] = useState<string>('TIID-7A');
  const [newStatus, setNewStatus] = useState<'Activo' | 'Pendiente'>('Activo');

  const hasSyncedOnce = useRef(false);
  const syncCallbackRef = useRef(onSyncStudents);
  syncCallbackRef.current = onSyncStudents;

  useEffect(() => {
    if (hasSyncedOnce.current) return;
    hasSyncedOnce.current = true;

    const token = getAccessToken();
    if (!token || !syncCallbackRef.current) return;

    let active = true;
    apiRequest<AdminUsersApiResponse>('/admin/users')
      .then((res) => {
        if (!active || !syncCallbackRef.current) return;
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : res?.data?.items ||
              res?.data?.users ||
              res?.items ||
              res?.users ||
              [];

        if (list.length > 0) {
          const mapped: TeacherStudent[] = list.map((u, idx) => {
            const avgFromXp =
              typeof u.xp_total === 'number' && u.xp_total > 0
                ? Math.min(100, Number((75 + (u.xp_total / 1000) * 2.5).toFixed(1)))
                : 90.0;

            return {
              id: u.id || `api-u-${idx}`,
              name:
                u.full_name ||
                u.fullName ||
                u.name ||
                u.email ||
                `Usuario ${idx + 1}`,
              matricula: u.student_number || u.matricula || `UP240${100 + idx}`,
              currentModule:
                u.role === 'admin'
                  ? 'Panel Administración'
                  : u.role === 'teacher'
                    ? 'Gestión Docente'
                    : u.semester
                      ? `Módulo 3 · Semestre ${u.semester}`
                      : 'Módulo 3: Dilemas Éticos',
              average: avgFromXp,
              status:
                (u.status || '').toLowerCase() === 'pending' ||
                (u.status || '').toLowerCase() === 'pendiente'
                  ? 'Pendiente'
                  : 'Activo',
              group: idx % 2 === 0 ? 'TIID-7A' : 'TIID-7B',
            };
          });
          syncCallbackRef.current(mapped);
        }
      })
      .catch(() => {
        // Sin sesión válida o endpoint restringido: conserva lista local
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleStudents =
    selectedGroup === 'Todos'
      ? students
      : students.filter((s) => s.group === selectedGroup);

  const handleOpenModal = () => {
    setNewName('');
    setNewMatricula('');
    setNewGroup(selectedGroup === 'Todos' ? 'TIID-7A' : selectedGroup);
    setNewStatus('Activo');
    setIsModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newMatricula.trim()) return;

    const cleanName = newName.trim();
    const cleanMatricula = newMatricula.trim();
    const targetGroup = newGroup || 'TIID-7A';

    onAddStudent({
      name: cleanName,
      matricula: cleanMatricula,
      currentModule: 'Módulo 1: Introducción',
      average: 85.0,
      status: newStatus,
      group: targetGroup,
    });

    setIsModalOpen(false);
    setStatusFeedback(`Alumno "${cleanName}" (${cleanMatricula}) agregado a ${targetGroup}.`);
    setTimeout(() => setStatusFeedback(''), 3000);

    const token = getAccessToken();
    if (token) {
      try {
        await apiRequest('/admin/users', {
          method: 'POST',
          body: JSON.stringify({
            full_name: cleanName,
            student_number: cleanMatricula,
            status: newStatus === 'Activo' ? 'active' : 'pending',
          }),
        });
      } catch {
        // Si el backend rechaza el POST (405), queda guardado localmente
      }
    }
  };

  return (
    <div className="max-w-6xl space-y-4">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Alumnos</h1>
        <p className="text-sm text-ink-muted mt-1">Tu grupo, su módulo actual y su promedio.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="text-xs text-accent font-medium min-h-[16px]">
          {statusFeedback}
        </div>
      </div>

      <div className="bg-surface-sunken border border-line rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative">
            <select
              aria-label="Filtrar por grupo"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="appearance-none bg-surface border border-line text-xs font-medium text-ink-muted rounded-lg pl-3.5 pr-9 py-2.5 focus:outline-none focus:border-accent cursor-pointer"
            >
              <option value="Todos">Grupo: Todos</option>
              <option value="TIID-7A">Grupo: TIID-7A</option>
              <option value="TIID-7B">Grupo: TIID-7B</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-ink-subtle pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={handleOpenModal}
            className="bg-accent text-black font-bold text-xs px-4 py-2.5 rounded-lg hover:brightness-105 transition cursor-pointer"
          >
            Registrar alumno
          </button>
        </div>

        {visibleStudents.length === 0 ? (
          <div className="py-10 flex flex-col items-center">
            <div className="w-full overflow-x-auto"><div className="min-w-[640px] grid grid-cols-5 text-xs font-semibold uppercase tracking-wider text-ink-subtle pb-3 border-b border-line">
              <span>NOMBRE DEL ALUMNO</span>
              <span>MATRÍCULA</span>
              <span>MÓDULO ACTUAL</span>
              <span>PROMEDIO</span>
              <span>ESTATUS</span>
            </div></div>

            <div className="mt-5 sm:mt-10 w-full max-w-md bg-surface border border-line rounded-2xl py-8 sm:py-12 px-4 sm:px-6 flex flex-col items-center text-center space-y-4">
              <UserPlus className="w-8 h-8 text-ink-subtle" />
              <div>
                <h2 className="text-base font-bold text-white">No hay alumnos registrados</h2>
                <p className="text-xs text-ink-subtle mt-1">
                  Comienza agregando un estudiante a este grupo.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenModal}
                className="bg-accent text-black font-bold text-xs px-5 py-2.5 rounded-lg hover:brightness-105 transition cursor-pointer"
              >
                Registrar alumno
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    <th className="py-3 pr-4">NOMBRE DEL ALUMNO</th>
                    <th className="py-3 px-4">MATRÍCULA</th>
                    <th className="py-3 px-4">MÓDULO ACTUAL</th>
                    <th className="py-3 px-4">PROMEDIO</th>
                    <th className="py-3 pl-4">ESTATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-xs sm:text-sm">
                  {visibleStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-surface transition">
                      <td className="py-2.5 sm:py-4 pr-3 sm:pr-4 font-semibold text-white">
                        {student.name}
                      </td>
                      <td className="py-2.5 sm:py-4 px-2.5 sm:px-4 text-ink-subtle">{student.matricula}</td>
                      <td className="py-2.5 sm:py-4 px-2.5 sm:px-4 text-ink-muted">
                        {student.currentModule}
                      </td>
                      <td
                        className={`py-2.5 sm:py-4 px-2.5 sm:px-4 font-bold ${
                          student.average >= 80 ? 'text-accent' : 'text-ink-muted'
                        }`}
                      >
                        {student.average.toFixed(1)}
                      </td>
                      <td className="py-2.5 sm:py-4 pl-3 sm:pl-4">
                        {student.status === 'Activo' ? (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-success/10 text-success">
                            Activo
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-warning/10 text-warning">
                            Pendiente
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs text-ink-subtle">
              <span>
                Mostrando {visibleStudents.length} de {students.length} estudiantes
              </span>

            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-registrar-alumno-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveStudent}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-surface border border-line rounded-2xl p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="modal-registrar-alumno-title"
                  className="text-xl font-bold text-white"
                >
                  Registrar Nuevo Alumno
                </h2>
                <p className="text-xs text-ink-subtle mt-1">
                  Ingresa los datos académicos del estudiante.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar modal"
                className="w-9 h-9 rounded-lg bg-surface-raised border border-line flex items-center justify-center text-ink-muted hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="student-name"
                className="block text-xs font-semibold text-ink-muted mb-2"
              >
                NOMBRE DEL ALUMNO
              </label>
              <input
                id="student-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. María Fernanda López"
                className="w-full h-12 px-4 rounded-xl bg-surface-sunken border border-line text-sm text-white placeholder-ink-subtle focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label
                  htmlFor="student-matricula"
                  className="block text-xs font-semibold text-ink-muted mb-2"
                >
                  MATRÍCULA
                </label>
                <input
                  id="student-matricula"
                  type="text"
                  value={newMatricula}
                  onChange={(e) => setNewMatricula(e.target.value)}
                  placeholder="Ej. UP240350"
                  className="w-full h-12 px-4 rounded-xl bg-surface-sunken border border-line text-sm text-white placeholder-ink-subtle focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="student-group"
                  className="block text-xs font-semibold text-ink-muted mb-2"
                >
                  GRUPO
                </label>
                <div className="relative">
                  <select
                    id="student-group"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="appearance-none w-full h-12 px-4 rounded-xl bg-surface-sunken border border-line text-sm text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="TIID-7A">TIID-7A</option>
                    <option value="TIID-7B">TIID-7B</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-ink-subtle pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="student-status"
                  className="block text-xs font-semibold text-ink-muted mb-2"
                >
                  ESTATUS INICIAL
                </label>
                <div className="relative">
                  <select
                    id="student-status"
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as 'Activo' | 'Pendiente')
                    }
                    className="appearance-none w-full h-12 px-4 rounded-xl bg-surface-sunken border border-line text-sm font-medium text-success focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Pendiente">Pendiente</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-ink-subtle pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="h-12 rounded-xl bg-surface-raised border border-line text-sm font-semibold text-white hover:bg-line-strong transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-12 rounded-xl bg-accent text-black text-sm font-bold hover:brightness-105 transition cursor-pointer"
              >
                Guardar Alumno
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
