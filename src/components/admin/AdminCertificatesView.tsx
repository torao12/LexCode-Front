'use client';

import React, { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  formatDate,
  inputBase,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  qs,
  useApiData,
  type Paged,
} from '@/components/ui';

interface AdminCertificate {
  id: string;
  folio: string;
  holderName: string;
  finalScore: number;
  issuedAt: string;
  revoked: boolean;
  student: { username: string } | null;
  path: { title: string } | null;
}

export const AdminCertificatesView: React.FC = () => {
  const [revoked, setRevoked] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApiData<Paged<AdminCertificate>>(
    `/admin/certificates${qs({ revoked: revoked || undefined, page, pageSize: 20 })}`,
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const toggle = async (c: AdminCertificate) => {
    setBusy(c.id);
    setMsg('');
    try {
      await api(`/admin/certificates/${c.id}`, { method: 'PATCH', body: { revoked: !c.revoked } });
      reload();
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="max-w-6xl space-y-5">
      <PageHeader
        title="Constancias"
        subtitle="Todas las constancias emitidas. Una constancia revocada aparece como no válida al verificar su folio."
        actions={
          <select
            aria-label="Estado"
            value={revoked}
            onChange={(e) => {
              setRevoked(e.target.value);
              setPage(1);
            }}
            className={`${inputBase} w-44`}
          >
            <option value="">Todas</option>
            <option value="false">Vigentes</option>
            <option value="true">Revocadas</option>
          </select>
        }
      />
      {msg && <Notice kind="error" text={msg} />}
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.items.length ? (
        <EmptyState message="No hay constancias con este filtro." />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-ink-subtle border-b border-line">
                  <th className="px-4 py-3 font-semibold">Folio</th>
                  <th className="px-4 py-3 font-semibold">Titular</th>
                  <th className="px-4 py-3 font-semibold">Ruta</th>
                  <th className="px-4 py-3 font-semibold">Calificación</th>
                  <th className="px-4 py-3 font-semibold">Emitida</th>
                  <th className="px-4 py-3 font-semibold text-right">Estado</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3.5">
                      <a href={`/verificar/${c.folio}`} target="_blank" rel="noopener" className="font-mono text-accent hover:underline">
                        {c.folio}
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">{c.holderName}</p>
                      {c.student && <p className="text-xs text-ink-muted">@{c.student.username}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-ink-soft">{c.path?.title ?? '—'}</td>
                    <td className="px-4 py-3.5 text-white tabular-nums">{Number(c.finalScore).toFixed(1)}</td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">{formatDate(c.issuedAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-3">
                        <Badge tone={c.revoked ? 'pink' : 'cyan'}>{c.revoked ? 'Revocada' : 'Vigente'}</Badge>
                        <Button small variant={c.revoked ? 'outline' : 'danger'} disabled={busy === c.id} onClick={() => void toggle(c)}>
                          {c.revoked ? 'Restablecer' : 'Revocar'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </>
      )}
    </div>
  );
};
