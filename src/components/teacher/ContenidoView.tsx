'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { AREA_LABELS, type Group, type LearningPath, type QuizSummary } from '@/lib/learning';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  formatDate,
  inputClass,
  Loading,
  Notice,
  qs,
  useApiData,
  type Paged,
} from '@/components/ui';

const LABELS = ['A', 'B', 'C', 'D'] as const;

interface DraftQuestion {
  prompt: string;
  explanation: string;
  options: string[];
  correct: number;
}

const emptyQuestion = (): DraftQuestion => ({ prompt: '', explanation: '', options: ['', ''], correct: 0 });

const QuizBuilder: React.FC<{ groupId: string; onCreated: () => void; onCancel: () => void }> = ({
  groupId,
  onCreated,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [seconds, setSeconds] = useState('45');
  const [attempts, setAttempts] = useState('3');
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const patch = (i: number, q: Partial<DraftQuestion>) =>
    setQuestions((qs) => qs.map((x, j) => (j === i ? { ...x, ...q } : x)));

  const submit = async (publish: boolean) => {
    setBusy(true);
    setMsg('');
    try {
      await api('/quizzes', {
        method: 'POST',
        body: {
          groupId,
          title: title.trim(),
          timeLimitSeconds: seconds ? Number(seconds) : null,
          maxAttempts: Number(attempts) || 3,
          isPublished: publish,
          questions: questions.map((q) => ({
            prompt: q.prompt.trim(),
            type: 'multiple_choice',
            explanation: q.explanation.trim(),
            options: q.options.map((body, k) => ({ label: LABELS[k], body: body.trim(), isCorrect: k === q.correct })),
          })),
        },
      });
      onCreated();
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <h2 className="text-lg font-bold text-white">Nuevo quiz para el grupo</h2>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_9rem_9rem] gap-4">
        <Field label="Título" htmlFor="q-title">
          <input id="q-title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Repaso: Ley Federal de Protección de Datos" />
        </Field>
        <Field label="Segundos por pregunta" htmlFor="q-sec" hint="Vacío: sin límite">
          <input id="q-sec" type="number" min={5} max={3600} value={seconds} onChange={(e) => setSeconds(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Intentos" htmlFor="q-att">
          <input id="q-att" type="number" min={1} max={10} value={attempts} onChange={(e) => setAttempts(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={i} className="rounded-xl border border-line bg-surface-sunken p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Pregunta {i + 1}</p>
              {questions.length > 1 && (
                <Button small variant="ghost" aria-label={`Quitar pregunta ${i + 1}`} onClick={() => setQuestions((qs) => qs.filter((_, j) => j !== i))}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
            <Field label="Enunciado" htmlFor={`p-${i}`}>
              <textarea id={`p-${i}`} value={q.prompt} onChange={(e) => patch(i, { prompt: e.target.value })} rows={2} className={`${inputClass} h-auto py-2.5`} />
            </Field>
            <fieldset className="space-y-2">
              <legend className="text-xs text-ink-muted mb-1">Opciones · marca la correcta</legend>
              {q.options.map((o, k) => (
                <div key={k} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${i}`}
                    checked={q.correct === k}
                    onChange={() => patch(i, { correct: k })}
                    aria-label={`La opción ${LABELS[k]} es la correcta`}
                    className="accent-[var(--color-accent)] w-4 h-4 shrink-0"
                  />
                  <span className="w-5 text-xs font-bold text-ink-muted">{LABELS[k]}</span>
                  <input
                    value={o}
                    onChange={(e) => patch(i, { options: q.options.map((x, m) => (m === k ? e.target.value : x)) })}
                    className={inputClass}
                    aria-label={`Opción ${LABELS[k]}`}
                  />
                  {q.options.length > 2 && (
                    <Button
                      small
                      variant="ghost"
                      aria-label={`Quitar opción ${LABELS[k]}`}
                      onClick={() =>
                        patch(i, {
                          options: q.options.filter((_, m) => m !== k),
                          correct: q.correct === k ? 0 : q.correct > k ? q.correct - 1 : q.correct,
                        })
                      }
                    >
                      ✕
                    </Button>
                  )}
                </div>
              ))}
              {q.options.length < 4 && (
                <button type="button" onClick={() => patch(i, { options: [...q.options, ''] })} className="text-xs font-semibold text-accent cursor-pointer">
                  + Agregar opción
                </button>
              )}
            </fieldset>
            <Field label="Explicación (se muestra al responder)" htmlFor={`e-${i}`}>
              <input id={`e-${i}`} value={q.explanation} onChange={(e) => patch(i, { explanation: e.target.value })} className={inputClass} />
            </Field>
          </li>
        ))}
      </ol>
      <Button variant="ghost" onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}>
        <span className="inline-flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Agregar pregunta
        </span>
      </Button>

      {msg && <Notice kind="error" text={msg} />}
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => void submit(false)}>
          Guardar borrador
        </Button>
        <Button disabled={busy} onClick={() => void submit(true)}>
          Publicar
        </Button>
      </div>
    </Card>
  );
};

const GroupQuizzes: React.FC<{ groupId: string }> = ({ groupId }) => {
  const { data, error, loading, reload } = useApiData<Paged<QuizSummary>>(`/quizzes${qs({ groupId, pageSize: 50 })}`);
  const [building, setBuilding] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setMsg('');
    try {
      await fn();
      reload();
    } catch (err) {
      setMsg(errorMessage(err));
    }
  };

  return (
    <section className="space-y-4" aria-labelledby="gq-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="gq-title" className="text-xl font-semibold text-white">
            Quizzes de tu grupo
          </h2>
          <p className="text-sm text-ink-muted mt-1">Tus alumnos los ven en Actividades, en «De tu docente».</p>
        </div>
        {!building && <Button onClick={() => setBuilding(true)}>Nuevo quiz</Button>}
      </div>

      {building && (
        <QuizBuilder
          groupId={groupId}
          onCancel={() => setBuilding(false)}
          onCreated={() => {
            setBuilding(false);
            reload();
          }}
        />
      )}
      {msg && <Notice kind="error" text={msg} />}

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.items.length ? (
        !building && <EmptyState message="Aún no creas quizzes para este grupo." />
      ) : (
        <ul className="bg-surface border border-line rounded-2xl divide-y divide-line">
          {data.items.map((q) => (
            <li key={q.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white flex items-center gap-2">
                  {q.title}
                  <Badge tone={q.is_published ? 'cyan' : 'gray'}>{q.is_published ? 'Publicado' : 'Borrador'}</Badge>
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {q.time_limit_seconds ? `${q.time_limit_seconds} s por pregunta` : 'Sin límite de tiempo'} · {q.max_attempts}{' '}
                  {q.max_attempts === 1 ? 'intento' : 'intentos'}
                  {q.due_at && ` · cierra el ${formatDate(q.due_at)}`}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  small
                  variant={q.is_published ? 'ghost' : 'outline'}
                  onClick={() => void run(() => api(`/quizzes/${q.id}`, { method: 'PATCH', body: { isPublished: !q.is_published } }))}
                >
                  {q.is_published ? 'Ocultar' : 'Publicar'}
                </Button>
                {confirm === q.id ? (
                  <>
                    <Button small variant="ghost" onClick={() => setConfirm(null)}>
                      No
                    </Button>
                    <Button small variant="danger" onClick={() => void run(() => api(`/quizzes/${q.id}`, { method: 'DELETE' }))}>
                      Sí, borrar
                    </Button>
                  </>
                ) : (
                  <Button small variant="ghost" aria-label={`Borrar ${q.title}`} onClick={() => setConfirm(q.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const OfficialPaths: React.FC = () => {
  const { data, error, loading, reload } = useApiData<LearningPath[]>('/paths');
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <section className="space-y-4" aria-labelledby="op-title">
      <div>
        <h2 id="op-title" className="text-xl font-semibold text-white">
          Rutas oficiales
        </h2>
        <p className="text-sm text-ink-muted mt-1">El contenido base que siguen todos los alumnos. Lo administra LexCode.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(data ?? []).map((p) => (
          <Card key={p.id} className="p-5 space-y-3">
            <div>
              <p className="text-xs text-ink-muted">{AREA_LABELS[p.area]}</p>
              <p className="text-base font-bold text-white">{p.title}</p>
              {p.description && <p className="text-sm text-ink-muted mt-1">{p.description}</p>}
            </div>
            <ul className="space-y-1.5 border-t border-line pt-3">
              {p.modules.map((m) => (
                <li key={m.id} className="text-sm text-ink-soft flex justify-between gap-3">
                  <span className="truncate">{m.title}</span>
                  <span className="text-xs text-ink-muted shrink-0">{m.xp_reward} XP</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
};

export const ContenidoView: React.FC = () => {
  const { data: groups } = useApiData<Group[]>('/groups');
  const [groupId, setGroupId] = useState('');
  const active = (groups ?? []).filter((g) => g.is_active);
  const current = groupId || active[0]?.id || '';

  return (
    <div className="max-w-6xl space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Contenido</h1>
          <p className="text-sm text-ink-muted mt-1">Las rutas oficiales y los quizzes que preparas para tu grupo.</p>
        </div>
        {active.length > 1 && (
          <select aria-label="Grupo" value={current} onChange={(e) => setGroupId(e.target.value)} className="h-10 px-3 rounded-lg bg-surface-sunken border border-line text-sm text-white">
            {active.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {groups && !active.length ? (
        <EmptyState message="Crea un grupo en Alumnos para preparar quizzes propios." />
      ) : (
        current && <GroupQuizzes key={current} groupId={current} />
      )}
      <OfficialPaths />
    </div>
  );
};
