import type { Metadata } from 'next';
import { AdminCertificatesView } from '@/components/admin/AdminCertificatesView';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Constancias' };

export default function Page() {
  return <AdminCertificatesView />;
}
