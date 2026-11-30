'use client';

import React, { useState } from 'react';
import { Copy, MessageSquare, UserMinus } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { timeAgo, type Group, type GroupStudent } from '@/lib/learning';
import { Button, Card, EmptyState, ErrorState, Field, inputClass, Loading, Notice, useApiData } from '@/components/ui';

type Msg = { kind: 'ok' | 'error'; text: string } | null;

const CreateGroup: React.FC<{ onCreated: (g: Group) => void; onCancel: () => void }> = ({ onCreated, onCancel }) => {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [term, setTerm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const g = await api<Group>('/groups', {
        method: 'POST',
        body: { name: name.trim(), subject: subject.trim() || null, term: term.trim() || null },
      });
      onCreated(g);
    } catch (err) {
      setMsg({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-lg font-bold text-white">Nuevo grupo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Nombre" htmlFor="g-name">
            <input id="g-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="TIID-7A" required minLength={3} />
          </Field>
          <Field label="Materia (opcional)" htmlFor="g-subject">
            <input id="g-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} placeholder="Ética y Legislación Informática" />
          </Field>
          <Field label="Periodo (opcional)" htmlFor="g-term">
            <input id="g-term" value={term} onChange={(e) => setTerm(e.target.value)} className={inputClass} placeholder="2026-3" />
          </Field>
        </div>
        {msg && <Notice kind={msg.kind} text={msg.text} />}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Creando…' : 'Crear grupo'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

const StudentRow: React.FC<{ s: GroupStudent; groupId: string; onRemoved: () => void }> = ({ s, groupId, onRemoved }) => {
  const [mode, setMode] = useState<'idle' | 'comment' | 'remove'>('idle');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const comment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/groups/${groupId}/comments`, { method: 'POST', body: { studentId: s.student_id, body: body.trim() } });
      setMsg({ kind: 'ok', text: 'Comentario enviado.' });
      setBody('');
      setMode('idle');
    } catch (err) {
      setMsg({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api(`/groups/${groupId}/members/${s.student_id}`, { method: 'DELETE' });
      onRemoved();
    } catch (err) {
      setMsg({ kind: 'error', text: errorMessage(err) });
      setBusy(false);
    }
  };

  return (
    <>
      <tr className="border-b border-line last:border-0 align-top">
        <td className="px-4 py-3.5">
          <p className="font-semibold text-white">{s.full_name}</p>
          <p className="text-xs text-ink-muted">{s.student_number ?? 'Sin matrícula'}</p>
        </td>
        <td className="px-4 py-3.5 text-sm text-ink-soft">
          {s.level} <span className="text-xs text-ink-muted">· {s.xp_total.toLocaleString('es-MX')} XP</span>
        </td>
        <td className="px-4 py-3.5 text-sm font-semibold text-white tabular-nums">
          {s.average_score === null ? <span className="text-ink-muted font-normal">—</span> : Number(s.average_score).toFixed(1)}
        </td>
        <td className="px-4 py-3.5 text-sm text-ink-soft">
          {s.modules_completed}
          {s.current_module && <span className="block text-xs text-ink-muted">{s.current_module}</span>}
        </td>
        <td className="px-4 py-3.5 text-xs text-ink-muted">{s.last_activity_at ? timeAgo(s.last_activity_at) : 'Sin actividad'}</td>
        <td className="px-4 py-3.5">
          <div className="flex justify-end gap-2">
            <Button small variant="outline" aria-label={`Comentar a ${s.full_name}`} onClick={() => setMode(mode === 'comment' ? 'idle' : 'comment')}>
              <MessageSquare className="w-3.5 h-3.5" />
            </Button>
            {mode === 'remove' ? (
              <>
                <Button small variant="ghost" onClick={() => setMode('idle')}>
                  No
                </Button>
                <Button small variant="danger" disabled={busy} onClick={() => void remove()}>
                  Sí, quitar
                </Button>
              </>
            ) : (
              <Button small variant="ghost" aria-label={`Quitar a ${s.full_name} del grupo`} onClick={() => setMode('remove')}>
                <UserMinus className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </td>
      </tr>
      {(mode === 'comment' || msg) && (
        <tr className="border-b border-line">
          <td colSpan={6} className="px-4 pb-4">
            {mode === 'comment' && (
              <form onSubmit={comment} className="flex gap-2">
                <label htmlFor={`c-${s.student_id}`} className="sr-only">
                  Comentario para {s.full_name}
                </label>
                <input
                  id={`c-${s.student_id}`}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={`Comentario para ${s.full_name.split(' ')[0]}`}
                  className={inputClass}
                  required
                  maxLength={2000}
                />
                <Button type="submit" disabled={busy || !body.trim()}>
                  Enviar
                </Button>
              </form>
            )}
            {msg && <Notice kind={msg.kind} text={msg.text} />}
          </td>
        </tr>
      )}
    </>
  );
};

const GroupDetail: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, loading, reload } = useApiData<Group & { students: GroupStudent[] }>(`/groups/${id}`);
  const [copied, setCopied] = useState(false);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? 'No se encontró el grupo'} onRetry={reload} />;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(data.invite_code ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin portapapeles: el código queda visible para copiarlo a mano.
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-lg font-bold text-white">{data.name}</p>
          <p className="text-sm text-ink-muted">
            {[data.subject, data.term].filter(Boolean).join(' · ') || 'Sin materia'} · {data.students.length}{' '}
            {data.students.length === 1 ? 'alumno' : 'alumnos'}
          </p>
        </div>
        {data.invite_code && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-ink-muted">Código para unirse</p>
              <p className="font-mono text-xl font-bold tracking-widest text-accent">{data.invite_code}</p>
            </div>
            <Button small variant="outline" onClick={() => void copy()} aria-label="Copiar código">
              {copied ? '✔' : <Copy className="w-3.5 h-3.5" />}
            </Button>
          </div>
        )}
      </Card>

      {!data.students.length ? (
        <EmptyState message="Aún no hay alumnos. Comparte el código para que se unan desde su inicio." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-ink-subtle border-b border-line">
                <th className="px-4 py-3 font-semibold">Alumno</th>
                <th className="px-4 py-3 font-semibold">Nivel</th>
                <th className="px-4 py-3 font-semibold">Promedio</th>
                <th className="px-4 py-3 font-semibold">Módulos</th>
                <th className="px-4 py-3 font-semibold">Última actividad</th>
                <th className="px-4 py-3 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <StudentRow key={s.student_id} s={s} groupId={data.id} onRemoved={reload} />
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};

export const AlumnosView: React.FC = () => {
  const { data, error, loading, reload } = useApiData<Group[]>('/groups');
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const groups = (data ?? []).filter((g) => g.is_active);
  const current = selected ?? groups[0]?.id ?? null;

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Alumnos</h1>
          <p className="text-sm text-ink-muted mt-1">Tus grupos, su avance y comentarios para cada alumno.</p>
        </div>
        {!creating && <Button onClick={() => setCreating(true)}>Nuevo grupo</Button>}
      </div>

      {creating && (
        <CreateGroup
          onCancel={() => setCreating(false)}
          onCreated={(g) => {
            setCreating(false);
            setSelected(g.id);
            reload();
          }}
        />
      )}

      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Grupos">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={g.id === current}
              onClick={() => setSelected(g.id)}
              className={`px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer ${
                g.id === current ? 'border-accent bg-accent-soft text-white' : 'border-line text-ink-muted hover:text-white'
              }`}
            >
              {g.name}
              {typeof g.student_count === 'number' && <span className="text-ink-muted font-normal"> · {g.student_count}</span>}
            </button>
          ))}
        </div>
      )}

      {current ? (
        <GroupDetail key={current} id={current} />
      ) : (
        !creating && <EmptyState message="Todavía no tienes grupos. Crea uno para obtener su código de invitación." />
      )}
    </div>
  );
};
