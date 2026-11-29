'use client';

import React, { useState } from 'react';
import { LexCodeLogo } from '@/components/brand/LexCodeLogo';
import { LexisMascot } from '@/components/brand/LexisMascot';
import { INITIAL_DILEMAS } from '@/data/mockLexCode';

interface LandingViewProps {
  onStartAdventure: () => void;
  onLogin: () => void;
}

const SAMPLE = INITIAL_DILEMAS[0];
// Dos opciones del primer caso: la correcta y una infracción, en orden fijo.
const SAMPLE_OPTIONS = SAMPLE.options.filter((o) => o.id === 'A' || o.id === 'B');

const STEPS = [
  {
    title: 'Lee el caso',
    text: 'Situaciones reales de equipos de software: datos de usuarios, licencias, accesos indebidos, vulnerabilidades.',
  },
  {
    title: 'Toma una decisión',
    text: 'Elige qué harías. No hay trucos: cada opción es algo que un equipo de verdad podría hacer.',
  },
  {
    title: 'La ley responde',
    text: 'Lexis te explica qué dice la ley, qué sanción aplica y cómo evitarla. Sumas XP, subes de nivel y ganas insignias.',
  },
];

const MODULES = [
  { name: 'Introducción y ética', law: 'Código de ética ACM / IEEE' },
  { name: 'Datos personales y privacidad', law: 'LFPDPPP y derechos ARCO' },
  { name: 'Dilemas y casos de la industria', law: 'Casos prácticos con consecuencias legales' },
  { name: 'Propiedad intelectual', law: 'Ley Federal del Derecho de Autor y licencias' },
];

const scrollTo = (id: string) => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

/** El caso de ejemplo: la primera interacción con LexCode. */
const SampleDilemma: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const picked = SAMPLE_OPTIONS.find((o) => o.id === pickedId) ?? null;

  return (
    <div className="relative bg-surface border border-line rounded-2xl p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-sm text-ink-muted">Caso de ejemplo · {SAMPLE.category.replace(/ · /g, ', ')}</p>
          <h2 className="text-xl sm:text-2xl font-bold text-white">{SAMPLE.title}</h2>
          <p className="text-sm text-ink-soft leading-relaxed">{SAMPLE.description}</p>
        </div>
        <LexisMascot
          expression={!picked ? 'thinking' : picked.isCorrect ? 'celebrate' : 'sad'}
          className="w-20 h-24 sm:w-24 sm:h-28 shrink-0 -mt-1"
        />
      </div>

      <div className="mt-5 space-y-2.5" role="group" aria-label="Elige qué harías">
        {SAMPLE_OPTIONS.map((opt) => {
          const isPicked = opt.id === pickedId;
          const tone = !picked
            ? 'border-line hover:border-accent/60'
            : isPicked
              ? opt.isCorrect
                ? 'border-success bg-success/10'
                : 'border-danger bg-danger/10'
              : 'border-line opacity-60';
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isPicked}
              disabled={Boolean(picked)}
              onClick={() => setPickedId(opt.id)}
              className={`w-full text-left px-4 py-3 rounded-xl border bg-surface-sunken text-sm text-white transition-colors duration-150 cursor-pointer disabled:cursor-default ${tone}`}
            >
              {opt.text}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {picked && (
          <div className="lx-notice mt-5 space-y-3 border-t border-line pt-5">
            <p className={`text-sm font-bold ${picked.isCorrect ? 'text-success' : 'text-danger'}`}>
              {picked.isCorrect ? '✔ ' : '✖ '}
              {picked.feedbackTitle}
            </p>
            <blockquote className="border-l-2 border-accent pl-4 font-legal italic text-base text-ink-soft leading-relaxed">
              {SAMPLE.lawQuote}
            </blockquote>
            <p className="text-sm text-ink-muted">{picked.feedbackText}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onStart}
                className="bg-accent text-black font-semibold text-sm px-5 py-2.5 rounded-lg hover:brightness-105 cursor-pointer"
              >
                Resolver los demás casos
              </button>
              {!picked.isCorrect && (
                <button
                  type="button"
                  onClick={() => setPickedId(null)}
                  className="border border-line-strong text-white font-semibold text-sm px-5 py-2.5 rounded-lg hover:border-accent cursor-pointer"
                >
                  Intentar de nuevo
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const LandingView: React.FC<LandingViewProps> = ({ onStartAdventure, onLogin }) => {
  return (
    <div className="min-h-screen bg-canvas text-white relative overflow-x-hidden">
      <div
        className="pointer-events-none absolute right-0 top-0 w-[220px] sm:w-[360px] lg:w-[460px] h-[240px] sm:h-[360px] lg:h-[440px] lexcode-dot-pattern opacity-70"
        aria-hidden="true"
      />

      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <LexCodeLogo size="md" />

        <nav className="flex items-center gap-1 sm:gap-6 text-sm shrink-0" aria-label="Navegación pública">
          <button
            type="button"
            onClick={() => scrollTo('como-funciona')}
            className="hidden md:inline-block text-ink-muted hover:text-white transition-colors cursor-pointer"
          >
            Cómo funciona
          </button>
          <button
            type="button"
            onClick={() => scrollTo('modulos')}
            className="hidden md:inline-block text-ink-muted hover:text-white transition-colors cursor-pointer"
          >
            Módulos
          </button>
          <button
            type="button"
            onClick={onLogin}
            className="text-white font-semibold hover:text-accent transition-colors whitespace-nowrap px-2 py-2 cursor-pointer"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={onStartAdventure}
            className="hidden sm:inline-block bg-accent text-black font-semibold px-5 py-2.5 rounded-full hover:brightness-105 whitespace-nowrap cursor-pointer"
          >
            Regístrate gratis
          </button>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-5xl sm:text-6xl font-extrabold leading-[1.04] text-white text-balance">
              Tú decides.
              <br />
              <span className="text-accent">La ley responde.</span>
            </h1>
            <p className="text-base sm:text-lg text-ink-muted max-w-md leading-relaxed">
              Resuelve dilemas reales de la industria del software y aprende la ley mexicana que los regula: datos
              personales, propiedad intelectual y ciberseguridad.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartAdventure}
                className="bg-accent text-black font-semibold text-sm px-6 py-3 rounded-lg hover:brightness-105 cursor-pointer"
              >
                Crear mi cuenta
              </button>
              <button
                type="button"
                onClick={() => scrollTo('como-funciona')}
                className="border border-line-strong text-white font-semibold text-sm px-6 py-3 rounded-lg hover:border-accent cursor-pointer"
              >
                Cómo funciona
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SampleDilemma onStart={onStartAdventure} />
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-8 border-t border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Cómo funciona</h2>
            <ol className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
              {STEPS.map((step, i) => (
                <li key={step.title} className="space-y-3">
                  <span className="font-display text-4xl font-light text-accent" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed max-w-xs">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="modulos" className="scroll-mt-8 border-t border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <h2 className="text-3xl sm:text-4xl font-bold text-white">Módulos</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Cuatro módulos con dilemas, memorama, completa la frase y quizzes. Tu docente sigue el avance del
                grupo desde su panel.
              </p>
            </div>
            <ul className="lg:col-span-8 divide-y divide-line border-y border-line">
              {MODULES.map((m, i) => (
                <li key={m.name} className="py-5 grid grid-cols-[2.5rem_1fr] sm:grid-cols-[3rem_1fr_auto] gap-x-4 gap-y-1 items-baseline">
                  <span className="font-display text-lg text-ink-subtle tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-lg font-semibold text-white">{m.name}</span>
                  <span className="col-start-2 sm:col-start-3 text-sm text-ink-muted">{m.law}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="font-legal italic text-2xl sm:text-3xl text-white max-w-2xl leading-snug">
              “El código que escribes también es una decisión.”
            </p>
            <button
              type="button"
              onClick={onStartAdventure}
              className="bg-accent text-black font-semibold text-sm px-6 py-3 rounded-lg hover:brightness-105 cursor-pointer self-start sm:self-auto"
            >
              Crear mi cuenta
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-ink-subtle">
          <LexCodeLogo size="sm" />
          <span>Universidad Politécnica de Chiapas · 2026</span>
        </div>
      </footer>
    </div>
  );
};
