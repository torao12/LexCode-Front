'use client';

import React, { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  formatDate,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  qs,
  useApiData,
  type BadgeTone,
  type Paged,
  inputBase,
} from '@/components/ui';

interface RoleRequest {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  message: string;
  institution: string;
  subject_area: string;
  rejection_note: string | null;
  resolved_at: string | null;
  created_at: string;
  user: { id: string; full_name: string; username: string; email: string } | null;
  resolver: { id: string; full_name: string } | null;
}

const STATUS_LABEL: Record<RoleRequest['status'], [string, BadgeTone]> = {
  pending:  ['Pendiente', 'amber'],
  approved: ['Aprobada',  'cyan'],
  rejected: ['Rechazada', 'pink'],
};

export const AdminRoleRequestsView: React.FC = () => {
  const [filter, setFilter]   = useState<'' | 'pending' | 'approved' | 'rejected'>('');
  const [page, setPage]       = useState(1);
  const [busy, setBusy]       = useState<string | null>(null);
  const [notice, setNotice]   = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const [rejecting, setRejecting] = useState<RoleRequest | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const path = `/admin/role-requests${qs({ status: filter || undefined, page, pageSize: 20 })}`;
  const { data, error, loading, reload, setData } = useApiData<Paged<RoleRequest>>(path);

  const updateRow = (id: string, patch: Partial<RoleRequest>) =>
    setData((prev) =>
      prev ? { ...prev, items: prev.items.map((r) => (r.id === id ? { ...r, ...patch } : r)) } : prev,
    );

  const resolve = async (req: RoleRequest, approve: boolean, note?: string) => {
    setBusy(req.id);
    setNotice(null);
    try {
      const updated = await api<RoleRequest>(`/admin/role-requests/${req.id}`, {
        method: 'PATCH',
        body: { approve, note: note ?? undefined },
      });
      updateRow(req.id, updated);
      setNotice({
        kind: 'ok',
        text: approve
          ? `${req.user?.full_name ?? 'El usuario'} ahora es docente.`
          : `Solicitud de ${req.user?.full_name ?? 'el usuario'} rechazada.`,
      });
      setRejecting(null);
      setRejectNote('');
    } catch (err) {
      setNotice({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const openReject = (req: RoleRequest) => {
    setRejecting(req);
    setRejectNote('');
    setNotice(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Solicitudes docentes" />

      {notice && <Notice kind={notice.kind} text={notice.text} />}

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-surface border border-line rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h3 className="font-bold text-base">Rechazar solicitud</h3>
            <p className="text-sm text-ink-muted">
              Escribe una nota para{' '}
              <span className="font-medium text-ink">
                {rejecting.user?.full_name ?? 'el usuario'}
              </span>{' '}
              explicando el motivo.
            </p>
            <textarea
              className={`${inputBase} resize-none w-full`}
              rows={3}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Ej. No encontramos la institución en nuestro directorio…"
              minLength={5}
              maxLength={500}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" small onClick={() => setRejecting(null)} disabled={!!busy}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                small
                disabled={rejectNote.trim().length < 5 || !!busy}
                onClick={() => resolve(rejecting, false, rejectNote.trim())}
              >
                {busy === rejecting.id ? 'Enviando…' : 'Confirmar rechazo'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {(['', 'pending', 'approved', 'rejected'] as const).map((s) => (
          <button
            key={s}
            onClick={() => { setFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === s
                ? 'bg-accent text-white'
                : 'bg-surface border border-line text-ink-muted hover:text-ink'
            }`}
          >
            {s === ''         ? 'Todas'
              : s === 'pending'  ? 'Pendientes'
              : s === 'approved' ? 'Aprobadas'
              : 'Rechazadas'}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.items.length ? (
        <EmptyState
          message={
            filter === 'pending'
              ? 'No hay solicitudes pendientes por revisar.'
              : 'No hay solicitudes en esta categoría.'
          }
        />
      ) : (
        <div className="space-y-3">
          {data.items.map((req) => {
            const [label, tone] = STATUS_LABEL[req.status];
            const isLoading = busy === req.id;
            return (
              <div key={req.id} className="bg-surface border border-line rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{req.user?.full_name ?? '—'}</span>
                      <span className="text-xs text-ink-muted">@{req.user?.username}</span>
                      <Badge tone={tone}>{label}</Badge>
                    </div>
                    <p className="text-xs text-ink-muted">{req.user?.email}</p>
                  </div>
                  <span className="text-xs text-ink-subtle shrink-0">{formatDate(req.created_at)}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <div>
                    <span className="text-ink-muted text-xs">Institución</span>
                    <p>{req.institution}</p>
                  </div>
                  <div>
                    <span className="text-ink-muted text-xs">Área / materia</span>
                    <p>{req.subject_area}</p>
                  </div>
                </div>

                <div className="text-sm">
                  <span className="text-ink-muted text-xs">Mensaje</span>
                  <p className="whitespace-pre-wrap">{req.message}</p>
                </div>

                {req.rejection_note && (
                  <div className="bg-surface-sunken border border-line rounded-xl p-3 text-sm">
                    <span className="text-xs text-ink-muted block mb-0.5">Nota de rechazo</span>
                    {req.rejection_note}
                  </div>
                )}

                {req.status === 'pending' && (
                  <div className="flex gap-2 pt-1">
                    <Button variant="primary" small disabled={isLoading} onClick={() => resolve(req, true)}>
                      {isLoading ? 'Procesando…' : 'Aprobar → Docente'}
                    </Button>
                    <Button variant="danger" small disabled={isLoading} onClick={() => openReject(req)}>
                      Rechazar
                    </Button>
                  </div>
                )}

                {req.resolved_at && req.resolver && (
                  <p className="text-xs text-ink-subtle">
                    Procesada por {req.resolver.full_name} el {formatDate(req.resolved_at)}
                  </p>
                )}
              </div>
            );
          })}

          <Pagination page={data.page} total={data.total} pageSize={data.pageSize} onPage={setPage} />
        </div>
      )}
    </div>
  );
};
