'use client';

import React, { use, useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { formatDate } from '@/components/ui';
import { LinkPageShell } from '@/components/public/LinkPageShell';

interface Verification {
  folio: string;
  holderName: string;
  pathTitle: string;
  finalScore: number;
  issuedAt: string;
  isValid: boolean;
}

/** Página pública a la que lleva el código QR de cada constancia. */
export const VerifyCertificate: React.FC<{ params: Promise<{ folio: string }> }> = ({ params }) => {
  const { folio } = use(params);
  const [data, setData] = useState<Verification | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api<Verification>(`/certificates/verify/${encodeURIComponent(folio)}`, { auth: false })
      .then((d) => alive && setData(d))
      .catch((err) => alive && setError(errorMessage(err) || 'not_found'));
    return () => {
      alive = false;
    };
  }, [folio]);

  if (error) {
    return (
      <LinkPageShell title="No encontramos esta constancia" expression="doubtful">
        <p className="text-sm text-ink-muted text-center">
          Revisa que el folio <span className="font-mono text-white">{folio}</span> esté completo, tal como aparece en la
          constancia.
        </p>
      </LinkPageShell>
    );
  }
  if (!data) {
    return (
      <LinkPageShell title="Verificando constancia…" expression="focused">
        <p className="text-sm text-ink-muted text-center font-mono">{folio}</p>
      </LinkPageShell>
    );
  }

  return (
    <LinkPageShell
      title={data.isValid ? 'Constancia válida' : 'Constancia no válida'}
      expression={data.isValid ? 'graduate' : 'sad'}
    >
      <p className={`text-sm text-center font-semibold ${data.isValid ? 'text-success' : 'text-danger'}`}>
        {data.isValid
          ? '✔ LexCode emitió esta constancia y sigue vigente.'
          : '✖ Esta constancia fue revocada y ya no acredita la ruta.'}
      </p>
      <dl className="divide-y divide-line border-y border-line text-sm">
        {[
          ['Titular', data.holderName],
          ['Ruta', data.pathTitle],
          ['Calificación final', Number(data.finalScore).toFixed(1)],
          ['Fecha de emisión', formatDate(data.issuedAt)],
          ['Folio', data.folio],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-ink-muted">{k}</dt>
            <dd className={`text-white text-right ${k === 'Folio' ? 'font-mono' : 'font-semibold'}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </LinkPageShell>
  );
};
