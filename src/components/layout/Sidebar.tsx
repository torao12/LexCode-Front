'use client';

import React from 'react';
import {
  LayoutGrid,
  GitBranch,
  ClipboardCheck,
  BookOpen,
  Award,
  Bot,
  User,
  Users,
  Settings,
  LogOut,
  ShieldCheck,
  Flag,
  FileText,
  ScrollText,
  TimerOff,
  BadgeCheck,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { AdminRoute, StudentRoute, TeacherRoute, UserRole } from '@/types/lexcode';
import { ADMIN_PATHS, STUDENT_PATHS, TEACHER_PATHS } from '@/lib/routes';
import { X } from 'lucide-react';
import { LexCodeLogo } from '@/components/brand/LexCodeLogo';

interface NavItem<T extends string> {
  id: T;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  role: UserRole;
  /** Sección activa (id de la ruta del rol). */
  active: string;
  userName: string;
  onLogout: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = { student: 'Alumno', teacher: 'Docente', admin: 'Administrador' };

const studentNav: NavItem<StudentRoute>[] = [
  { id: 'dashboard', label: 'Inicio', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'dilemas', label: 'Dilemas', icon: <GitBranch className="w-4 h-4" /> },
  { id: 'actividades', label: 'Actividades', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'glosario', label: 'Glosario', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'insignias', label: 'Insignias', icon: <Award className="w-4 h-4" /> },
  { id: 'chatbot', label: 'Lexis', icon: <Bot className="w-4 h-4" /> },
  { id: 'perfil', label: 'Perfil', icon: <User className="w-4 h-4" /> },
];

const teacherNav: NavItem<TeacherRoute>[] = [
  { id: 'dashboard', label: 'Inicio', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'alumnos', label: 'Alumnos', icon: <Users className="w-4 h-4" /> },
  { id: 'modulos', label: 'Contenido', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'configuracion', label: 'Configuración', icon: <Settings className="w-4 h-4" /> },
];

const adminNav: NavItem<AdminRoute>[] = [
  { id: 'usuarios', label: 'Usuarios', icon: <Users className="w-4 h-4" /> },
  { id: 'arco', label: 'Solicitudes ARCO', icon: <ShieldCheck className="w-4 h-4" /> },
  { id: 'reportes', label: 'Reportes', icon: <Flag className="w-4 h-4" /> },
  { id: 'glosario', label: 'Glosario', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'lexis', label: 'Lexis', icon: <Bot className="w-4 h-4" /> },
  { id: 'documentos', label: 'Documentos legales', icon: <FileText className="w-4 h-4" /> },
  { id: 'trampas', label: 'Intentos sospechosos', icon: <TimerOff className="w-4 h-4" /> },
  { id: 'constancias', label: 'Constancias', icon: <BadgeCheck className="w-4 h-4" /> },
  { id: 'solicitudes', label: 'Solicitudes docentes', icon: <UserCheck className="w-4 h-4" /> },
  { id: 'bitacora', label: 'Bitácora', icon: <ScrollText className="w-4 h-4" /> },
  { id: 'perfil', label: 'Mi perfil', icon: <User className="w-4 h-4" /> },
];

function NavList<T extends string>({
  items,
  paths,
  active,
  onAfterSelect,
}: {
  items: NavItem<T>[];
  paths: Record<T, string>;
  active: string;
  onAfterSelect?: () => void;
}) {
  return (
    <>
      {items.map((item) => {
        const isActive = active === item.id;
        return (
          <Link
            key={item.id}
            href={paths[item.id]}
            onClick={onAfterSelect}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full flex items-center gap-3.5 px-6 py-3 text-sm font-medium transition-colors relative ${
              isActive ? 'bg-accent-soft text-white' : 'text-ink-muted hover:text-white hover:bg-surface-sunken'
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-accent" aria-hidden="true" />
            )}
            <span className={isActive ? 'text-accent' : 'text-ink-muted'}>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  active,
  userName,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const initials =
    userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'LX';

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/75 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[228px] shrink-0 bg-canvas border-r border-line flex flex-col justify-between min-h-screen py-6 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-6 mb-9 flex items-center justify-between">
            <LexCodeLogo size="md" />
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Cerrar menú"
                className="p-1.5 rounded-lg text-ink-muted hover:text-white hover:bg-surface lg:hidden cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

        <nav className="space-y-1.5" aria-label="Navegación principal">
          {role === 'student' && <NavList items={studentNav} paths={STUDENT_PATHS} active={active} onAfterSelect={onCloseMobile} />}
          {role === 'teacher' && <NavList items={teacherNav} paths={TEACHER_PATHS} active={active} onAfterSelect={onCloseMobile} />}
          {role === 'admin' && <NavList items={adminNav} paths={ADMIN_PATHS} active={active} onAfterSelect={onCloseMobile} />}
        </nav>
      </div>

      {/* Cuenta activa: el rol lo asigna un administrador, no se cambia desde aquí */}
      <div className="px-4 pt-6 border-t border-line">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-accent-soft border border-accent flex items-center justify-center text-xs font-bold text-accent shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{userName}</p>
            <p className="text-xs uppercase tracking-wider text-ink-subtle">{ROLE_LABELS[role]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg border border-line text-ink-muted hover:text-danger hover:border-danger transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
    </>
  );
};
