import type { Metadata } from 'next';
import { StudentInsignias } from '../views';

// La sesión vive en el navegador (localStorage), así que el servidor no puede pintar
// esta sección por adelantado: se excluye de la validación de navegación instantánea.
export const instant = false;

export const metadata: Metadata = { title: 'Insignias' };

export default function Page() {
  return <StudentInsignias />;
}
