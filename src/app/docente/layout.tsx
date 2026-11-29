import { RoleShell } from '@/components/layout/RoleShell';
import { TeacherDataProvider } from '@/lib/teacher-data';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell role="teacher">
      <TeacherDataProvider>{children}</TeacherDataProvider>
    </RoleShell>
  );
}
