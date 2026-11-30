'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Lock } from 'lucide-react';
import { errorMessage } from '@/lib/api';
import { useSession } from '@/lib/session';
import { LexisMascot } from '@/components/brand/LexisMascot';
import {
  elapsedMs,
  finishAttempt,
  sendAnswer,
  startAttempt,
  type DilemmaAnswer,
  type DilemmaDetail,
  type DilemmaSummary,
  type FinishResult,
} from '@/lib/learning';
import { EmptyState, ErrorState, Loading, Notice, useApiData } from '@/components/ui';

/** Etiqueta legible a partir de la categoría que guarda la base ("DILEMA ACTIVO - LEGISLACIÓN"). */
const categoryLabel = (c: string | null) => {
  if (!c) return '';
  const last = c.split(/ - | · /).pop() ?? c;
  return last.charAt(0) + last.slice(1).toLowerCase();
};

const Play: React.FC<{ id: string; onBack: () => void; onDone: () => void }> = ({ id, onBack, onDone }) => {
  const { reloadProfile } = useSession();
  const { data: d, error, loading, reload } = useApiData<DilemmaDetail>(`/dilemmas/${id}`);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [answer, setAnswer] = useState<DilemmaAnswer | null>(null);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const shownAt = useRef(0);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [id]);

  if (loading && !d) return <Loading />;
  if (error || !d) return <ErrorState message={error ?? 'No se encontró el dilema'} onRetry={reload} />;

  const choose = async (optionId: string) => {
    setPickedId(optionId);
    setBusy(true);
    setNotice('');
    try {
      const { attempt } = await startAttempt('dilemma', d.id);
      const a = await sendAnswer<DilemmaAnswer>(attempt.id, {
        optionId,
        timeMs: elapsedMs(shownAt.current),
      });
      setAnswer(a);
      const r = await finishAttempt(attempt.id);
      setResult(r);
      void reloadProfile();
      onDone();
    } catch (err) {
      setPickedId(null);
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const expected = answer ? d.options.find((o) => o.label === answer.expectedLabel) : null;

  return (
    <div className="max-w-6xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a dilemas
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <article className="lg:col-span-7 bg-surface border border-line rounded-2xl p-5 sm:p-7 space-y-5">
          <p className="text-sm text-ink-muted">
            Caso {d.number} · {categoryLabel(d.category)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{d.title}</h1>
          {d.subtitle && <p className="text-sm text-ink-muted -mt-3">{d.subtitle}</p>}
          <p className="text-base text-ink-soft leading-relaxed">{d.scenario}</p>
          {d.law_quote && (
            <blockquote className="border-l-2 border-accent pl-4 font-legal italic text-base text-ink-soft leading-relaxed">
              {d.law_quote}
            </blockquote>
          )}

          <div className="space-y-3 pt-1" role="group" aria-label="¿Qué harías?">
            {d.options.map((opt) => {
              const isPicked = opt.id === pickedId;
              const isExpected = answer && opt.label === answer.expectedLabel;
              const tone = !answer
                ? isPicked
                  ? 'border-accent bg-accent/10'
                  : 'border-line hover:border-line-strong'
                : isExpected
                  ? 'border-success bg-success/10'
                  : isPicked
                    ? 'border-danger bg-danger/10'
                    : 'border-line opacity-60';
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={busy || Boolean(answer)}
                  aria-pressed={isPicked}
                  onClick={() => void choose(opt.id)}
                  className={`w-full text-left p-4 rounded-xl border bg-surface-sunken flex items-start gap-3.5 transition-colors duration-150 cursor-pointer disabled:cursor-default ${tone}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-surface-raised border border-line flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {opt.label}
                  </span>
                  <span className="text-sm text-white leading-relaxed pt-0.5">{opt.body}</span>
                </button>
              );
            })}
          </div>
          {notice && <Notice kind="error" text={notice} />}
        </article>

        <aside className="lg:col-span-5 bg-surface border border-line rounded-2xl p-5 sm:p-6 space-y-4" aria-live="polite">
          <div className="flex items-center gap-4">
            <LexisMascot
              expression={!answer ? (busy ? 'focused' : 'thinking') : answer.isCorrect ? 'celebrate' : 'sad'}
              className="w-20 h-24 shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-accent">Análisis de Lexis</p>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {answer ? answer.feedbackTitle : 'Evalúa el impacto legal y ético'}
              </h2>
            </div>
          </div>

          {!answer ? (
            <p className="text-sm text-ink-muted leading-relaxed">
              Elige la opción que tomarías. Lexis te dirá qué dice la ley y qué consecuencias tiene.
            </p>
          ) : (
            <div className="lx-notice space-y-4">
              <p className={`text-sm font-bold ${answer.isCorrect ? 'text-success' : 'text-danger'}`}>
                {answer.isCorrect ? '✔ Decisión correcta' : '✖ No era la mejor decisión'} ·{' '}
                {answer.xpDelta >= 0 ? `+${answer.xpDelta}` : answer.xpDelta} XP
              </p>
              <p className="text-sm text-ink-soft leading-relaxed">{answer.feedbackText}</p>
              {answer.sanction && (
                <p className="text-sm text-warning">
                  <span aria-hidden="true">⚠ </span>
                  {answer.sanction}
                </p>
              )}
              {!answer.isCorrect && expected && (
                <p className="text-sm text-ink-muted">
                  La opción esperada era <strong className="text-white">{expected.label}</strong>: {expected.body}
                </p>
              )}
              {d.legal_reference && (
                <div className="border-t border-line pt-4 text-sm">
                  <p className="text-ink-muted">Fundamento</p>
                  <p className="text-white font-semibold">
                    {d.legal_reference.law}
                    {d.legal_reference.article ? `, ${d.legal_reference.article}` : ''}
                  </p>
                  {d.legal_reference.summary && <p className="text-ink-muted mt-1">{d.legal_reference.summary}</p>}
                </div>
              )}
              {result && result.newBadges.length > 0 && (
                <p className="text-sm text-success">✔ Nueva insignia: {result.newBadges.map((b) => b.title).join(', ')}</p>
              )}
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:brightness-105 cursor-pointer"
              >
                Continuar
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export const DilemasView: React.FC = () => {
  const { data, error, loading, reload } = useApiData<DilemmaSummary[]>('/dilemmas');
  const [activeId, setActiveId] = useState<string | null>(null);

  if (activeId) return <Play id={activeId} onBack={() => setActiveId(null)} onDone={reload} />;
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const items = data ?? [];
  const done = items.filter((d) => d.status === 'completed').length;

  return (
    <div className="max-w-6xl space-y-5 sm:space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Dilemas éticos y legales</h1>
          <p className="text-sm text-ink-muted mt-1">Resuelve casos de la industria y descubre qué dice la ley.</p>
        </div>
        <span className="text-sm font-semibold text-accent">
          {done} de {items.length} completados
        </span>
      </div>

      {!items.length ? (
        <EmptyState message="Todavía no hay dilemas publicados." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {items.map((d, index) => {
            const locked = d.status === 'locked';
            const completed = d.status === 'completed';
            return (
              <div
                key={d.id}
                className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-5 ${
                  locked ? 'bg-surface-sunken border-line' : 'bg-surface border-line hover:border-accent/50 transition-colors'
                }`}
              >
                <div className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Caso {d.number} · {categoryLabel(d.category)}
                  </p>
                  <h2 className={`text-lg font-bold ${locked ? 'text-ink-muted' : 'text-white'}`}>{d.title}</h2>
                  <p className={`text-sm line-clamp-3 leading-relaxed ${locked ? 'text-ink-subtle' : 'text-ink-muted'}`}>
                    {d.scenario}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
                  {completed ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                      <Check className="w-4 h-4" aria-hidden="true" /> Completado
                    </span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Completa el caso {items[index - 1]?.number ?? index} para desbloquear
                    </span>
                  ) : (
                    <span className="text-sm text-ink-soft">Disponible</span>
                  )}
                  {!locked && !completed && (
                    <button
                      type="button"
                      onClick={() => setActiveId(d.id)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent text-black hover:brightness-105 cursor-pointer"
                    >
                      Resolver caso
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
