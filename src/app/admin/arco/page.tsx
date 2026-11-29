import type { Metadata } from 'next';
import { AdminArcoView } from '@/components/admin/AdminArcoView';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Solicitudes ARCO' };

export default function Page() {
  return <AdminArcoView />;
}
