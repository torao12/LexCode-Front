'use client';

import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { BadgeHex, BadgeVariant } from '@/components/brand/BadgeHex';
import type { BadgeInfo, Certificate } from '@/lib/learning';
import { EmptyState, ErrorState, formatDate, Loading, Notice, useApiData } from '@/components/ui';

const VISUAL: Record<string, { variant: BadgeVariant; laurels: boolean }> = {
  check_ribbon: { variant: 'check', laurels: false },
  star_laurel: { variant: 'star', laurels: true },
  flame_lock: { variant: 'flame', laurels: false },
  doc_lock: { variant: 'scroll', laurels: false },
};

const Hex: React.FC<{ b: BadgeInfo }> = ({ b }) => {
  const visual = VISUAL[b.variant] ?? { variant: 'check' as const, laurels: false };
  return (
    <BadgeHex
      badge={{
        id: b.code,
        title: b.title,
        earned: b.earned,
        meta: b.earned
          ? b.earnedAt
            ? `Obtenida el ${formatDate(b.earnedAt)}`
            : b.description
          : `Para ganarla: ${b.requirement.charAt(0).toLowerCase()}${b.requirement.slice(1)}`,
        theme: b.earned ? 'yellow' : 'locked',
      }}
      size="md"
      variant={visual.variant}
      laurels={visual.laurels}
    />
  );
};

const Certificates: React.FC = () => {
  const { data, error, loading, reload } = useApiData<Certificate[]>('/certificates');
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const download = async (c: Certificate) => {
    setBusy(c.id);
    setNotice('');
    try {
      const { url } = await api<{ url: string }>(`/certificates/${c.id}/download`);
      window.open(url, '_blank', 'noopener');
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="space-y-4" aria-labelledby="certs-title">
      <div>
        <h2 id="certs-title" className="text-xl font-semibold text-white">
          Constancias
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Se emiten al completar una ruta. Cualquiera puede verificarlas con su folio.
        </p>
      </div>
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState message="Aún no tienes constancias. Completa todos los módulos de una ruta para obtener la tuya." />
      ) : (
        <ul className="bg-surface border border-line rounded-2xl divide-y divide-line">
          {data.map((c) => (
            <li key={c.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">{c.pathTitle}</p>
                <p className="text-sm text-ink-muted">
                  Folio {c.folio} · calificación {Number(c.finalScore).toFixed(1)} · {formatDate(c.issuedAt)}
                  {c.revoked && <span className="text-danger"> · ✖ revocada</span>}
                </p>
              </div>
              {!c.revoked && (
                <button
                  type="button"
                  onClick={() => void download(c)}
                  disabled={busy === c.id}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-accent text-sm font-semibold text-accent hover:bg-accent-soft disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {busy === c.id ? 'Preparando…' : 'Descargar PDF'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {notice && <Notice kind="error" text={notice} />}
    </section>
  );
};

export const InsigniasView: React.FC = () => {
  const { data, error, loading, reload } = useApiData<{ items: BadgeInfo[]; earned: number; total: number }>('/badges');

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const items = data?.items ?? [];
  const earned = items.filter((b) => b.earned);
  const locked = items.filter((b) => !b.earned);

  return (
    <div className="max-w-6xl space-y-8 sm:space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Insignias</h1>
        <span className="text-sm font-semibold text-accent">
          {data?.earned ?? 0} de {data?.total ?? 0} obtenidas
        </span>
      </div>

      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Obtenidas</h2>
        {earned.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 justify-items-center max-w-4xl">
            {earned.map((b) => (
              <Hex key={b.code} b={b} />
            ))}
          </div>
        ) : (
          <EmptyState message="Todavía no ganas insignias. Termina tu primer quiz para obtener la primera." />
        )}
      </section>

      {locked.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-white">Por ganar</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 justify-items-center max-w-4xl">
            {locked.map((b) => (
              <Hex key={b.code} b={b} />
            ))}
          </div>
        </section>
      )}

      <Certificates />
    </div>
  );
};
