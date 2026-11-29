import type { Metadata } from 'next';
import { AdminGlossaryView } from '@/components/admin/AdminGlossaryView';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Glosario' };

export default function Page() {
  return <AdminGlossaryView />;
}
