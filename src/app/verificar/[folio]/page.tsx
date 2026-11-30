import type { Metadata } from 'next';
import { Suspense } from 'react';
import { VerifyCertificate } from '@/components/public/VerifyCertificate';

// El folio cambia en cada enlace y la consulta se hace en el navegador.
export const instant = false;

export const metadata: Metadata = { title: 'Verificar constancia' };

export default function Page({ params }: { params: Promise<{ folio: string }> }) {
  return (
    <Suspense fallback={null}>
      <VerifyCertificate params={params} />
    </Suspense>
  );
}
