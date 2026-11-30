'use client';

import React, { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { Button, Card, EmptyState, ErrorState, formatDate, Loading, Notice, PageHeader, useApiData } from '@/components/ui';

interface Suspicious {
  attemptId: string;
  studentId: string;
  username: string | null;
  score: number;
  xpEarned: number;
  finishedAt: string;
  answers: number;
  avgSeconds: number;
  reason: string;
}

export const AdminCheatsView: React.FC = () => {
  const { data, error, loading, reload } = useApiData<Suspicious[]>('/admin/cheats?limit=100');
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const confirm = async (s: Suspicious) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ xpAnnulled: number; certificatesRevoked: number }>(`/admin/cheats/${s.attemptId}/confirm`, {
        method: 'POST',
      });
      setMsg({
        kind: 'ok',
        text: `Se anularon ${r.xpAnnulled} XP de @${s.username ?? 'alumno'}${
          r.certificatesRevoked ? ` y se revocaron ${r.certificatesRevoked} constancias` : ''
        }.`,
      });
      setConfirming(null);
      reload();
    } catch (err) {
      setMsg({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-5">
      <PageHeader
        title="Intentos sospechosos"
        subtitle="Quizzes con calificación alta respondidos demasiado rápido. Confirmar la trampa anula su XP y revoca la constancia de esa ruta."
      />
      {msg && <Notice kind={msg.kind} text={msg.text} />}
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState message="No hay intentos sospechosos por revisar." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-ink-subtle border-b border-line">
                <th className="px-4 py-3 font-semibold">Alumno</th>
                <th className="px-4 py-3 font-semibold">Calificación</th>
                <th className="px-4 py-3 font-semibold">Tiempo promedio</th>
                <th className="px-4 py-3 font-semibold">XP</th>
                <th className="px-4 py-3 font-semibold">Terminó</th>
                <th className="px-4 py-3 font-semibold text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.attemptId} className="border-b border-line last:border-0">
                  <td className="px-4 py-3.5 font-semibold text-white">@{s.username ?? 'sin usuario'}</td>
                  <td className="px-4 py-3.5 text-white tabular-nums">{Number(s.score).toFixed(0)}</td>
                  <td className="px-4 py-3.5 text-warning tabular-nums">
                    {s.avgSeconds} s <span className="text-xs text-ink-muted">· {s.answers} respuestas</span>
                  </td>
                  <td className="px-4 py-3.5 text-ink-soft tabular-nums">{s.xpEarned}</td>
                  <td className="px-4 py-3.5 text-xs text-ink-muted">{formatDate(s.finishedAt, true)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-2">
                      {confirming === s.attemptId ? (
                        <>
                          <Button small variant="ghost" onClick={() => setConfirming(null)}>
                            Cancelar
                          </Button>
                          <Button small variant="danger" disabled={busy} onClick={() => void confirm(s)}>
                            Anular {s.xpEarned} XP
                          </Button>
                        </>
                      ) : (
                        <Button small variant="outline" onClick={() => setConfirming(s.attemptId)}>
                          Confirmar trampa
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};
