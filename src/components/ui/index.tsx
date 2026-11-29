'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';

/** Piezas comunes del panel de administración (mismo estilo que el resto de LexCode). */

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Carga datos de la API con estados de carga y error; `reload()` vuelve a pedirlos. */
export function useApiData<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    const ctrl = new AbortController();
    let active = true;
    api<T>(path, { signal: ctrl.signal })
      .then((d) => {
        if (!active) return;
        setData(d);
        setError('');
      })
      .catch((err) => {
        if (active && (err as Error).name !== 'AbortError') setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      ctrl.abort();
    };
  }, [path, version]);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((v) => v + 1);
  }, []);

  return { data, error, loading, reload, setData };
}

export const PageHeader: React.FC<{ title: string; subtitle?: string; actions?: React.ReactNode }> = ({
  title,
  subtitle,
  actions,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
      {subtitle && <p className="text-sm text-ink-muted mt-1.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-surface border border-line rounded-2xl ${className}`}>{children}</div>
);

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';
const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-black hover:brightness-105',
  outline: 'bg-accent-soft border border-accent text-accent hover:bg-accent-soft',
  ghost: 'border border-line text-ink-muted hover:text-white hover:border-line-strong',
  danger: 'bg-danger/10 border border-danger text-danger hover:bg-danger/20',
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; small?: boolean }
> = ({ variant = 'primary', small, className = '', type = 'button', ...props }) => (
  <button
    type={type}
    {...props}
    className={`${small ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-xs'} rounded-lg font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_STYLES[variant]} ${className}`}
  />
);

/** Estilo de campo sin ancho (para filtros en línea: agrega w-44, max-w-sm, etc.). */
export const inputBase =
  'h-10 px-3.5 rounded-lg bg-surface-sunken border border-line text-sm text-white placeholder-ink-subtle focus:outline-none focus:border-accent [color-scheme:dark]';

export const inputClass = `w-full ${inputBase}`;

export const Field: React.FC<{ label: string; htmlFor: string; children: React.ReactNode; hint?: string }> = ({
  label,
  htmlFor,
  children,
  hint,
}) => (
  <div>
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-ink-muted mb-1.5">
      {label}
    </label>
    {children}
    {hint && <p className="text-xs text-ink-subtle mt-1">{hint}</p>}
  </div>
);

const BADGE_TONES = {
  cyan: 'bg-accent-soft text-accent border-accent/40',
  pink: 'bg-danger/10 text-danger border-danger/40',
  amber: 'bg-warning/10 text-warning border-warning/40',
  gray: 'bg-surface text-ink-muted border-line',
};
export type BadgeTone = keyof typeof BADGE_TONES;

export const Badge: React.FC<{ tone?: BadgeTone; children: React.ReactNode }> = ({ tone = 'gray', children }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold ${BADGE_TONES[tone]}`}>
    {children}
  </span>
);

export const Loading: React.FC = () => (
  <div className="py-16 flex justify-center" role="status">
    <div className="w-7 h-7 rounded-full border-2 border-line border-t-accent animate-spin" aria-hidden="true" />
    <span className="sr-only">Cargando…</span>
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <Card className="p-5 sm:p-8 text-center space-y-3">
    <p role="alert" className="text-sm text-danger">
      {message}
    </p>
    {onRetry && (
      <Button variant="ghost" small onClick={onRetry}>
        <span className="inline-flex items-center gap-1.5">
          <RotateCw className="w-3 h-3" /> Reintentar
        </span>
      </Button>
    )}
  </Card>
);

export const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <Card className="p-10 text-center text-sm text-ink-subtle">{message}</Card>
);

export const Notice: React.FC<{ kind: 'ok' | 'error'; text: string }> = ({ kind, text }) => (
  <p
    role={kind === 'error' ? 'alert' : 'status'}
    className={`lx-notice text-sm font-semibold ${kind === 'ok' ? 'text-success' : 'text-danger'}`}
  >
    {kind === 'ok' ? '✔ ' : '✖ '}
    {text}
  </p>
);

export const Pagination: React.FC<{ page: number; pageSize: number; total: number; onPage: (p: number) => void }> = ({
  page,
  pageSize,
  total,
  onPage,
}) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return <p className="text-xs text-ink-subtle">{total} en total</p>;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs text-ink-muted">
      <span>
        {total} en total · página {page} de {pages}
      </span>
      <div className="flex gap-2">
        <Button variant="ghost" small disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Anterior
        </Button>
        <Button variant="ghost" small disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Siguiente
        </Button>
      </div>
    </div>
  );
};

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return d.toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

/** Construye un query string ignorando valores vacíos. */
export function qs(params: Record<string, string | number | undefined | null>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString()}` : '';
}
