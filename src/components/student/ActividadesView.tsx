'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lock, Timer } from 'lucide-react';
import { errorMessage } from '@/lib/api';
import { useSession } from '@/lib/session';
import { LexisMascot } from '@/components/brand/LexisMascot';
import {
  AREA_LABELS,
  elapsedMs,
  finishAttempt,
  sendAnswer,
  startAttempt,
  type Activities,
  type FillBlankBoard,
  type FinishResult,
  type MemoryBoard,
  type QuizAnswer,
  type QuizDetail,
  type QuizSummary,
} from '@/lib/learning';
import { EmptyState, ErrorState, formatDate, Loading, Notice, useApiData, type Paged } from '@/components/ui';

type Mode = { kind: 'quiz'; id: string } | { kind: 'memory'; id: string } | { kind: 'fill'; id: string } | null;

const primary =
  'px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:brightness-105 cursor-pointer disabled:opacity-50';

// ── Resultado común ──────────────────────────────────────────────────────────

const Summary: React.FC<{ r: FinishResult; onBack: () => void }> = ({ r, onBack }) => {
  const good = r.score >= 70;
  return (
    <div className="lx-notice bg-surface border border-line rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 max-w-3xl">
      <LexisMascot expression={good ? 'trophy' : 'doubtful'} className="w-32 h-40 shrink-0" />
      <div className="space-y-3 text-center sm:text-left">
        <h2 className="text-2xl font-bold text-white">{good ? '¡Bien hecho!' : 'Sigue practicando'}</h2>
        <p className="text-base text-ink-soft">
          {r.correct} de {r.total} correctas · calificación {Number(r.score).toFixed(0)}
        </p>
        <p className={`text-lg font-bold ${r.xpEarned >= 0 ? 'text-success' : 'text-danger'}`}>
          {r.xpEarned >= 0 ? `+${r.xpEarned}` : r.xpEarned} XP · nivel {r.level}
        </p>
        {r.newBadges.length > 0 && (
          <p className="text-sm text-success">✔ Nueva insignia: {r.newBadges.map((b) => b.title).join(', ')}</p>
        )}
        {r.certificateFolio && (
          <p className="text-sm text-success">✔ Completaste la ruta. Tu constancia ({r.certificateFolio}) está en Insignias.</p>
        )}
        <button type="button" onClick={onBack} className={primary}>
          Volver a actividades
        </button>
      </div>
    </div>
  );
};

const Back: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <button
    type="button"
    onClick={onBack}
    className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-white cursor-pointer"
  >
    <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a actividades
  </button>
);

// ── Quiz ─────────────────────────────────────────────────────────────────────

const QuizRunner: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
  const { reloadProfile } = useSession();
  const { data: quiz, error, loading } = useApiData<QuizDetail>(`/quizzes/${id}`);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<(QuizAnswer & { picked: string | null }) | null>(null);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const shownAt = useRef(0);

  // Empieza (o retoma) el intento en cuanto llega el quiz.
  useEffect(() => {
    if (!quiz || attemptId) return;
    startAttempt('quiz', quiz.id)
      .then((s) => {
        const answered = new Set(s.answered.map((a) => a.questionId));
        const next = quiz.questions.findIndex((q) => !answered.has(q.id));
        setAttemptId(s.attempt.id);
        setLimit(s.timer.untimed ? null : s.timer.perQuestionSeconds);
        setIndex(next === -1 ? quiz.questions.length : next);
      })
      .catch((err) => setNotice(errorMessage(err)));
  }, [quiz, attemptId]);

  const question = quiz?.questions[index];

  const answer = useCallback(
    async (optionId: string | null) => {
      if (!attemptId || !question || busy) return;
      setBusy(true);
      try {
        const a = await sendAnswer<QuizAnswer>(attemptId, {
          questionId: question.id,
          optionId,
          timeMs: elapsedMs(shownAt.current),
        });
        setFeedback({ ...a, picked: optionId });
      } catch (err) {
        setNotice(errorMessage(err));
      } finally {
        setBusy(false);
      }
    },
    [attemptId, question, busy],
  );

  // Reloj por pregunta.
  useEffect(() => {
    if (!question || feedback || limit === null) return;
    shownAt.current = performance.now();
    const t0 = shownAt.current;
    const tick = setInterval(() => {
      const remaining = Math.max(0, limit - Math.floor((performance.now() - t0) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(tick);
        void answer(null);
      }
    }, 250);
    return () => clearInterval(tick);
  }, [question, feedback, limit, answer]);

  useEffect(() => {
    if (question && limit === null) shownAt.current = performance.now();
  }, [question, limit]);

  const next = async () => {
    setFeedback(null);
    if (!quiz) return;
    if (index + 1 < quiz.questions.length) {
      setIndex(index + 1);
      return;
    }
    await finish();
  };

  const finish = async () => {
    if (!attemptId) return;
    setBusy(true);
    try {
      setResult(await finishAttempt(attemptId));
      void reloadProfile();
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading && !quiz) return <Loading />;
  if (error || !quiz) return <ErrorState message={error ?? 'No se encontró el quiz'} />;
  if (result) return <Summary r={result} onBack={onBack} />;

  return (
    <div className="max-w-3xl space-y-5">
      <Back onBack={onBack} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{quiz.title}</h1>
          <p className="text-sm text-ink-muted mt-1">
            Pregunta {Math.min(index + 1, quiz.questions.length)} de {quiz.questions.length}
          </p>
        </div>
        {limit !== null && !feedback && question && (
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums ${
              (left ?? limit) <= 5 ? 'text-warning' : 'text-ink-soft'
            }`}
            aria-live="off"
          >
            <Timer className="w-4 h-4" aria-hidden="true" /> {left ?? limit} s
          </span>
        )}
      </div>

      <div className="h-1.5 rounded-full bg-surface-raised overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-accent transition-[width] duration-200 ease-out"
          style={{ width: `${(index / quiz.questions.length) * 100}%` }}
        />
      </div>

      {notice && <Notice kind="error" text={notice} />}

      {question ? (
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-7 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{question.prompt}</h2>
          <div className="space-y-3" role="group" aria-label="Opciones">
            {question.options.map((o) => {
              const correct = feedback && o.label === feedback.correctLabel;
              const picked = feedback && o.id === feedback.picked;
              const tone = !feedback
                ? 'border-line hover:border-line-strong'
                : correct
                  ? 'border-success bg-success/10'
                  : picked
                    ? 'border-danger bg-danger/10'
                    : 'border-line opacity-60';
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={busy || Boolean(feedback) || !attemptId}
                  onClick={() => void answer(o.id)}
                  className={`w-full text-left p-4 rounded-xl border bg-surface-sunken flex items-start gap-3.5 transition-colors duration-150 cursor-pointer disabled:cursor-default ${tone}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-surface-raised border border-line flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {o.label}
                  </span>
                  <span className="text-sm text-white leading-relaxed pt-0.5">{o.body}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite">
            {feedback && (
              <div className="lx-notice border-t border-line pt-5 space-y-3">
                <p className={`text-sm font-bold ${feedback.isCorrect ? 'text-success' : 'text-danger'}`}>
                  {feedback.isCorrect ? '✔ Correcto' : feedback.timedOut ? '✖ Se acabó el tiempo' : '✖ Incorrecto'} ·{' '}
                  {feedback.xpDelta >= 0 ? `+${feedback.xpDelta}` : feedback.xpDelta} XP
                </p>
                <p className="text-sm text-ink-soft leading-relaxed">{feedback.explanation}</p>
                <button type="button" onClick={() => void next()} disabled={busy} className={primary}>
                  {index + 1 < quiz.questions.length ? 'Siguiente pregunta' : 'Ver resultado'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        attemptId && (
          <div className="bg-surface border border-line rounded-2xl p-6 space-y-4">
            <p className="text-sm text-ink-soft">Ya respondiste todas las preguntas de este intento.</p>
            <button type="button" onClick={() => void finish()} disabled={busy} className={primary}>
              Ver resultado
            </button>
          </div>
        )
      )}
    </div>
  );
};

// ── Memorama ─────────────────────────────────────────────────────────────────

const MemoryRunner: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
  const { reloadProfile } = useSession();
  const { data: board, error, loading } = useApiData<MemoryBoard>(`/activities/memory-match/${id}`);
  const [concept, setConcept] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<FinishResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
  }, [id]);

  if (loading && !board) return <Loading />;
  if (error || !board) return <ErrorState message={error ?? 'No se encontró el memorama'} />;
  if (result) return <Summary r={result} onBack={onBack} />;

  const usedDefs = new Set(Object.values(pairs));
  const complete = Object.keys(pairs).length === board.concepts.length;

  const pickDefinition = (defId: string) => {
    if (!concept) return;
    setPairs((p) => {
      const next = Object.fromEntries(Object.entries(p).filter(([, d]) => d !== defId));
      next[concept] = defId;
      return next;
    });
    setConcept(null);
  };

  const submit = async () => {
    setBusy(true);
    setNotice('');
    try {
      const { attempt } = await startAttempt('memory_match', board.module.id);
      await sendAnswer(attempt.id, {
        matches: Object.entries(pairs).map(([c, d]) => ({ concept: c, definition: d })),
        timeMs: elapsedMs(startedAt.current),
      });
      setResult(await finishAttempt(attempt.id));
      void reloadProfile();
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const textOf = (defId: string) => board.definitions.find((d) => d.id === defId)?.text ?? '';

  return (
    <div className="max-w-5xl space-y-5">
      <Back onBack={onBack} />
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{board.module.title}</h1>
        <p className="text-sm text-ink-muted mt-1">
          Elige un concepto y luego la definición que le corresponde. Puedes cambiar una pareja antes de enviar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="space-y-2.5" aria-label="Conceptos">
          <h2 className="text-sm font-semibold text-ink-muted">Conceptos</h2>
          {board.concepts.map((c) => {
            const active = concept === c.id;
            const paired = pairs[c.id];
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setConcept(active ? null : c.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer ${
                  active ? 'border-accent bg-accent/10' : paired ? 'border-accent/40 bg-surface' : 'border-line bg-surface hover:border-line-strong'
                }`}
              >
                <span className="text-sm font-semibold text-white">{c.text}</span>
                {paired && <span className="block text-xs text-ink-muted mt-1 line-clamp-1">→ {textOf(paired)}</span>}
              </button>
            );
          })}
        </section>

        <section className="space-y-2.5" aria-label="Definiciones">
          <h2 className="text-sm font-semibold text-ink-muted">Definiciones</h2>
          {board.definitions.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={!concept}
              onClick={() => pickDefinition(d.id)}
              className={`w-full text-left p-4 rounded-xl border bg-surface-sunken text-sm leading-relaxed transition-colors duration-150 cursor-pointer disabled:cursor-default ${
                usedDefs.has(d.id) ? 'border-line text-ink-muted' : 'border-line text-white'
              } ${concept ? 'hover:border-accent' : ''}`}
            >
              {d.text}
            </button>
          ))}
        </section>
      </div>

      {notice && <Notice kind="error" text={notice} />}
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => void submit()} disabled={!complete || busy} className={primary}>
          {busy ? 'Revisando…' : 'Enviar parejas'}
        </button>
        <span className="text-sm text-ink-muted">
          {Object.keys(pairs).length} de {board.concepts.length} parejas
        </span>
      </div>
    </div>
  );
};

// ── Completa la frase ────────────────────────────────────────────────────────

const FillRunner: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
  const { reloadProfile } = useSession();
  const { data: board, error, loading } = useApiData<FillBlankBoard>(`/activities/fill-blank/${id}`);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; answer: string; picked: string } | null>(null);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const shownAt = useRef(0);

  useEffect(() => {
    if (!board || attemptId) return;
    startAttempt('fill_blank', board.module.id)
      .then((s) => {
        const answered = new Set(s.answered.map((a) => a.itemId));
        const next = board.items.findIndex((it) => !answered.has(it.id));
        setAttemptId(s.attempt.id);
        setIndex(next === -1 ? board.items.length : next);
        shownAt.current = performance.now();
      })
      .catch((err) => setNotice(errorMessage(err)));
  }, [board, attemptId]);

  if (loading && !board) return <Loading />;
  if (error || !board) return <ErrorState message={error ?? 'No se encontró la actividad'} />;
  if (result) return <Summary r={result} onBack={onBack} />;

  const item = board.items[index];

  const choose = async (text: string) => {
    if (!attemptId || !item) return;
    setBusy(true);
    try {
      const a = await sendAnswer<{ isCorrect: boolean; answer: string }>(attemptId, {
        itemId: item.id,
        text,
        timeMs: elapsedMs(shownAt.current),
      });
      setFeedback({ ...a, picked: text });
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    setFeedback(null);
    shownAt.current = performance.now();
    if (index + 1 < board.items.length) {
      setIndex(index + 1);
      return;
    }
    if (!attemptId) return;
    setBusy(true);
    try {
      setResult(await finishAttempt(attemptId));
      void reloadProfile();
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Back onBack={onBack} />
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{board.module.title}</h1>
        <p className="text-sm text-ink-muted mt-1">
          Frase {Math.min(index + 1, board.items.length)} de {board.items.length}
        </p>
      </div>
      {notice && <Notice kind="error" text={notice} />}
      {item && (
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-7 space-y-5">
          <p className="text-sm font-semibold text-accent">{item.rule_title}</p>
          <p className="font-legal italic text-xl text-white leading-relaxed">
            {item.prefix}{' '}
            <span
              className={`not-italic inline-block min-w-24 px-2 border-b-2 text-center ${
                feedback ? (feedback.isCorrect ? 'border-success text-success' : 'border-danger text-danger') : 'border-accent text-ink-muted'
              }`}
            >
              {feedback ? feedback.picked : '____'}
            </span>{' '}
            {item.suffix}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {item.options.map((o) => (
              <button
                key={o}
                type="button"
                disabled={busy || Boolean(feedback) || !attemptId}
                onClick={() => void choose(o)}
                className="px-4 py-2.5 rounded-lg border border-line-strong bg-surface-sunken text-sm text-white hover:border-accent cursor-pointer disabled:cursor-default disabled:opacity-60"
              >
                {o}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {feedback && (
              <div className="lx-notice border-t border-line pt-5 space-y-3">
                <p className={`text-sm font-bold ${feedback.isCorrect ? 'text-success' : 'text-danger'}`}>
                  {feedback.isCorrect ? '✔ Correcto' : `✖ La respuesta era «${feedback.answer}»`}
                </p>
                <button type="button" onClick={() => void next()} disabled={busy} className={primary}>
                  {index + 1 < board.items.length ? 'Siguiente frase' : 'Ver resultado'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Lista ────────────────────────────────────────────────────────────────────

const GameCard: React.FC<{
  label: string;
  title: string;
  description: string;
  meta: string;
  done?: boolean;
  locked?: boolean;
  onOpen: () => void;
}> = ({ label, title, description, meta, done, locked, onOpen }) => (
  <button
    type="button"
    disabled={locked}
    onClick={onOpen}
    className={`text-left rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-4 min-h-44 transition-colors cursor-pointer disabled:cursor-not-allowed ${
      locked ? 'bg-surface-sunken border-line' : 'bg-surface border-line hover:border-accent'
    }`}
  >
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-ink-muted">{label}</span>
        {done && <span className="text-sm font-semibold text-success">✔ Completado</span>}
      </div>
      <h3 className={`text-lg font-bold ${locked ? 'text-ink-muted' : 'text-white'}`}>{title}</h3>
      <p className="text-sm text-ink-muted leading-relaxed">{description}</p>
    </div>
    <span className={`text-sm font-semibold inline-flex items-center gap-1.5 ${locked ? 'text-ink-subtle' : 'text-accent'}`}>
      {locked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
      {meta}
    </span>
  </button>
);

export const ActividadesView: React.FC = () => {
  const acts = useApiData<Activities>('/activities');
  const quizzes = useApiData<Paged<QuizSummary>>('/quizzes?pageSize=50');
  const [mode, setMode] = useState<Mode>(null);

  const back = () => {
    setMode(null);
    acts.reload();
    quizzes.reload();
  };

  if (mode?.kind === 'quiz') return <QuizRunner id={mode.id} onBack={back} />;
  if (mode?.kind === 'memory') return <MemoryRunner id={mode.id} onBack={back} />;
  if (mode?.kind === 'fill') return <FillRunner id={mode.id} onBack={back} />;

  if ((acts.loading && !acts.data) || (quizzes.loading && !quizzes.data)) return <Loading />;
  if (acts.error) return <ErrorState message={acts.error} onRetry={acts.reload} />;

  const official = quizzes.data?.items.filter((q) => !q.group_id) ?? acts.data?.audit ?? [];
  const groupQuizzes = quizzes.data?.items.filter((q) => q.group_id) ?? [];
  const games = [
    ...(acts.data?.memoryMatch ?? []).map((m) => ({ ...m, kind: 'memory' as const, label: 'Memorama' })),
    ...(acts.data?.fillBlank ?? []).map((m) => ({ ...m, kind: 'fill' as const, label: 'Completa la frase' })),
  ];

  const quizMeta = (q: QuizSummary) =>
    [
      q.time_limit_seconds ? `${q.time_limit_seconds} s por pregunta` : 'Sin límite de tiempo',
      `${q.max_attempts} ${q.max_attempts === 1 ? 'intento' : 'intentos'}`,
      q.due_at ? `entrega ${formatDate(q.due_at)}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Actividades</h1>
        <p className="text-sm text-ink-muted mt-1">Practica con quizzes y juegos. Cada respuesta suma o resta XP.</p>
      </div>

      {groupQuizzes.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-white">De tu docente</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {groupQuizzes.map((q) => (
              <GameCard
                key={q.id}
                label="Quiz de grupo"
                title={q.title}
                description={q.description ?? 'Quiz asignado por tu docente.'}
                meta={quizMeta(q)}
                onOpen={() => setMode({ kind: 'quiz', id: q.id })}
              />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Quizzes</h2>
        {official.length ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {official.map((q) => (
              <GameCard
                key={q.id}
                label={q.area ? AREA_LABELS[q.area] : 'Quiz'}
                title={q.title}
                description={q.description ?? ''}
                meta={quizMeta(q)}
                onOpen={() => setMode({ kind: 'quiz', id: q.id })}
              />
            ))}
          </div>
        ) : (
          <EmptyState message="Todavía no hay quizzes publicados." />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Juegos</h2>
        {games.length ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {games.map((g) => (
              <GameCard
                key={g.id}
                label={g.label}
                title={g.title}
                description={g.standard ?? ''}
                meta={g.unlocked ? `+${g.xp_reward} XP al completarlo` : 'Completa el módulo anterior para desbloquear'}
                done={g.completed}
                locked={!g.unlocked}
                onOpen={() => setMode({ kind: g.kind, id: g.id })}
              />
            ))}
          </div>
        ) : (
          <EmptyState message="Todavía no hay juegos publicados." />
        )}
      </section>
    </div>
  );
};
