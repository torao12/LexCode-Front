import type { Metadata } from 'next';
import { AdminCheatsView } from '@/components/admin/AdminCheatsView';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Intentos sospechosos' };

export default function Page() {
  return <AdminCheatsView />;
}
