import { RoleShell } from '@/components/layout/RoleShell';
import { StudentProgressProvider } from '@/lib/student-progress';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell role="student">
      <StudentProgressProvider>{children}</StudentProgressProvider>
    </RoleShell>
  );
}
