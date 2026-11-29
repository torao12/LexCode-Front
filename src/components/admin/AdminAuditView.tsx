'use client';

import React, { useState } from 'react';
import { Badge, Card, EmptyState, ErrorState, formatDate, inputBase, Loading, PageHeader, Pagination, type Paged, qs, useApiData, type BadgeTone } from '@/components/ui';

interface AuditEntry {
  id: number;
  actor_id: string | null;
  action: 'INSERT' | 'UPDATE' | 'DELETE' | 'ADMIN_READ' | 'EXPORT';
  table_name: string;
  record_id: string | null;
  changes: Record<string, unknown> | null;
  created_at: string;
  actor: { full_name: string; username: string } | null;
}

const ACTIONS: Record<AuditEntry['action'], [string, BadgeTone]> = {
  INSERT: ['Alta', 'cyan'],
  UPDATE: ['Cambio', 'amber'],
  DELETE: ['Baja', 'pink'],
  ADMIN_READ: ['Consulta', 'gray'],
  EXPORT: ['Exportación', 'gray'],
};

const TABLES: Record<string, string> = {
  profiles: 'Perfiles',
  consents: 'Consentimientos',
  arco_requests: 'Solicitudes ARCO',
};

const FIELD_LABELS: Record<string, string> = {
  status: 'Estado',
  role: 'Rol',
  response: 'Respuesta',
  responded_at: 'Respondida',
  full_name: 'Nombre',
  username: 'Usuario',
  major: 'Carrera',
  semester: 'Semestre',
  granted: 'Otorgado',
  deleted_at: 'Eliminación',
};

const VALUE_LABELS: Record<string, string> = {
  student: 'Alumno',
  teacher: 'Docente',
  admin: 'Administrador',
  active: 'Activa',
  suspended: 'Suspendida',
  pending_guardian: 'Espera tutor',
  deleted: 'En eliminación',
  received: 'Recibida',
  info_required: 'Falta información',
  in_review: 'En revisión',
  approved: 'Procedente',
  rejected: 'Improcedente',
  resolved: 'Resuelta',
  true: 'Sí',
  false: 'No',
};

const show = (v: unknown) => {
  if (v === null || v === undefined || v === '') return '∅';
  const raw = String(v);
  if (VALUE_LABELS[raw]) return VALUE_LABELS[raw];
  return /^\d{4}-\d{2}-\d{2}T/.test(raw) ? formatDate(raw, true) : raw;
};

/** Muestra los cambios { campo: { old, new } } de forma legible. */
const Changes: React.FC<{ changes: Record<string, unknown> | null }> = ({ changes }) => {
  if (!changes || !Object.keys(changes).length) return <span className="text-ink-subtle">—</span>;
  return (
    <ul className="space-y-0.5">
      {Object.entries(changes).map(([field, value]) => {
        const diff = value as { old?: unknown; new?: unknown } | null;
        const isDiff = diff && typeof diff === 'object' && ('old' in diff || 'new' in diff);
        return (
          <li key={field} className="text-xs">
            <span className="text-ink-muted">{FIELD_LABELS[field] ?? field}</span>
            {isDiff ? (
              <>
                : <span className="text-ink-muted line-through">{show(diff.old)}</span> →{' '}
                <span className="text-white">{show(diff.new)}</span>
              </>
            ) : (
              <>: {typeof value === 'object' ? JSON.stringify(value) : String(value)}</>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export const AdminAuditView: React.FC = () => {
  const [table, setTable] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApiData<Paged<AuditEntry>>(
    `/admin/audit${qs({ table, action, page, pageSize: 30 })}`,
  );

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader
        title="Bitácora"
        subtitle="Registro inalterable de cambios a perfiles, consentimientos y solicitudes ARCO (se conserva 12 meses)."
        actions={
          <>
            <select
              aria-label="Filtrar por tabla"
              value={table}
              onChange={(e) => {
                setPage(1);
                setTable(e.target.value);
              }}
              className={`${inputBase} w-48`}
            >
              <option value="">Todas las tablas</option>
              {Object.entries(TABLES).map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por acción"
              value={action}
              onChange={(e) => {
                setPage(1);
                setAction(e.target.value);
              }}
              className={`${inputBase} w-40`}
            >
              <option value="">Todas</option>
              {Object.entries(ACTIONS).map(([v, [t]]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </>
        }
      />
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.items.length ? (
        <EmptyState message="No hay registros con esos filtros." />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-ink-subtle border-b border-line">
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Fecha</th>
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Acción</th>
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Tabla</th>
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Registro</th>
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Quién</th>
                  <th className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-semibold">Cambios</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((e) => {
                  const [label, tone] = ACTIONS[e.action] ?? [e.action, 'gray' as BadgeTone];
                  return (
                    <tr key={e.id} className="border-b border-line last:border-0 align-top">
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3 text-xs text-ink-muted whitespace-nowrap">{formatDate(e.created_at, true)}</td>
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3">
                        <Badge tone={tone}>{label}</Badge>
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3 text-xs text-ink-soft">{TABLES[e.table_name] ?? e.table_name}</td>
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3 font-mono text-xs text-ink-subtle">{e.record_id?.slice(0, 8) ?? '—'}</td>
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3 text-xs">
                        {e.actor ? (
                          <span className="text-ink-soft" title={e.actor_id ?? undefined}>
                            {e.actor.full_name}
                            <span className="block text-xs text-ink-subtle">@{e.actor.username}</span>
                          </span>
                        ) : e.actor_id ? (
                          <span className="font-mono text-xs text-ink-subtle">{e.actor_id.slice(0, 8)}</span>
                        ) : (
                          <span className="text-ink-subtle">Sistema</span>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-5 sm:py-3">
                        <Changes changes={e.changes} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </>
      )}
    </div>
  );
};
