import type { AdminRoute, StudentRoute, TeacherRoute, UserRole } from '@/types/lexcode';

/** Rutas de cada sección, por rol. Una sola fuente para menú, títulos y redirecciones. */
export const STUDENT_PATHS: Record<StudentRoute, string> = {
  dashboard: '/alumno',
  dilemas: '/alumno/dilemas',
  actividades: '/alumno/actividades',
  glosario: '/alumno/glosario',
  insignias: '/alumno/insignias',
  chatbot: '/alumno/lexis',
  perfil: '/alumno/perfil',
  busqueda: '/alumno/busqueda',
};

export const TEACHER_PATHS: Record<TeacherRoute, string> = {
  dashboard: '/docente',
  alumnos: '/docente/alumnos',
  modulos: '/docente/modulos',
  configuracion: '/docente/configuracion',
};

export const ADMIN_PATHS: Record<AdminRoute, string> = {
  usuarios: '/admin',
  arco: '/admin/arco',
  reportes: '/admin/reportes',
  glosario: '/admin/glosario',
  lexis: '/admin/lexis',
  documentos: '/admin/documentos',
  bitacora: '/admin/bitacora',
  trampas: '/admin/trampas',
  constancias: '/admin/constancias',
  solicitudes: '/admin/solicitudes',
  perfil: '/admin/perfil',
};

export const PATHS_BY_ROLE: Record<UserRole, Record<string, string>> = {
  student: STUDENT_PATHS,
  teacher: TEACHER_PATHS,
  admin: ADMIN_PATHS,
};

export const HOME_BY_ROLE: Record<UserRole, string> = {
  student: STUDENT_PATHS.dashboard,
  teacher: TEACHER_PATHS.dashboard,
  admin: ADMIN_PATHS.usuarios,
};

export const ROLE_PREFIX: Record<UserRole, string> = {
  student: '/alumno',
  teacher: '/docente',
  admin: '/admin',
};

export const TITLES: Record<UserRole, Record<string, string>> = {
  student: {
    dashboard: 'Inicio',
    dilemas: 'Dilemas',
    actividades: 'Actividades',
    glosario: 'Glosario',
    insignias: 'Insignias',
    chatbot: 'Lexis',
    perfil: 'Perfil',
    busqueda: 'Búsqueda',
  },
  teacher: { dashboard: 'Inicio', alumnos: 'Alumnos', modulos: 'Contenido', configuracion: 'Configuración' },
  admin: {
    usuarios: 'Usuarios',
    arco: 'Solicitudes ARCO',
    reportes: 'Reportes',
    glosario: 'Glosario',
    lexis: 'Lexis',
    documentos: 'Documentos legales',
    bitacora: 'Bitácora',
    trampas: 'Intentos sospechosos',
    constancias: 'Constancias',
    solicitudes: 'Solicitudes docentes',
    perfil: 'Mi perfil',
  },
};

/** Sección activa a partir de la ruta (la más específica que coincida). */
export function sectionFromPath(role: UserRole, pathname: string): string {
  const entries = Object.entries(PATHS_BY_ROLE[role]).sort((a, b) => b[1].length - a[1].length);
  const hit = entries.find(([, path]) => pathname === path || pathname.startsWith(`${path}/`));
  return hit ? hit[0] : entries[entries.length - 1][0];
}
