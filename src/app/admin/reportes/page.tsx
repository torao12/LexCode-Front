import type { Metadata } from 'next';
import { AdminReportsView } from '@/components/admin/AdminReportsView';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Reportes' };

export default function Page() {
  return <AdminReportsView />;
}
