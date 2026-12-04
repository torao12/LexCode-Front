'use client';

import React, { useEffect, useState } from 'react';

type FontChoice = 'brand' | 'dyslexia';
type Theme = 'dark' | 'light' | 'system';
type Lang = 'es' | 'en';

interface Prefs {
  font: FontChoice;
  scale: number;
  theme: Theme;
  lang: Lang;
}

const KEY = 'lexcode.prefs';
const SCALES = [0.875, 1, 1.125, 1.25];
const SCALE_LABELS: Record<number, string> = {
  0.875: '87 %',
  1: '100 %',
  1.125: '112 %',
  1.25: '125 %',
};
const DEFAULTS: Prefs = { font: 'brand', scale: 1, theme: 'dark', lang: 'es' };

function readPrefs(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Prefs>;
    return {
      font: raw.font === 'dyslexia' ? 'dyslexia' : 'brand',
      scale: SCALES.includes(Number(raw.scale)) ? Number(raw.scale) : 1,
      theme: (['dark', 'light', 'system'] as Theme[]).includes(raw.theme as Theme)
        ? (raw.theme as Theme)
        : 'dark',
      lang: raw.lang === 'en' ? 'en' : 'es',
    };
  } catch {
    return DEFAULTS;
  }
}

function resolveTheme(theme: Theme): 'dark' | 'light' {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyPrefs(p: Prefs) {
  const root = document.documentElement;

  // — Fuente —
  if (p.font === 'dyslexia') root.dataset.font = 'dyslexia';
  else delete root.dataset.font;

  // — Escala —
  root.style.setProperty('--text-scale', String(p.scale));

  // — Tema —
  const resolved = resolveTheme(p.theme);
  root.dataset.theme = resolved;

  // — Idioma —
  root.lang = p.lang;
  document.cookie = `lexcode_lang=${p.lang};path=/;max-age=31536000;samesite=lax`;

  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* modo privado */
  }
}

/** Panel completo de preferencias: tema, texto, fuente e idioma. */
export const ReadingPreferences: React.FC = () => {
  const [prefs, setPrefs] = useState<Prefs>(() => (typeof window === 'undefined' ? DEFAULTS : readPrefs()));

  useEffect(() => {
    applyPrefs(prefs);

    // Reaccionar al cambio del sistema si el usuario eligió "sistema"
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMqChange = () => {
      const current = readPrefs();
      if (current.theme === 'system') applyPrefs(current);
    };
    mq.addEventListener('change', onMqChange);
    return () => mq.removeEventListener('change', onMqChange);
  }, [prefs]);

  const update = (patch: Partial<Prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyPrefs(next);
  };

  const idx = SCALES.indexOf(prefs.scale);

  const btn =
    'h-10 min-w-10 px-3 rounded-lg border border-line-strong text-sm font-semibold text-white hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors';

  const themeBtn = (t: Theme, label: string) => (
    <button
      key={t}
      type="button"
      onClick={() => update({ theme: t })}
      className={`flex-1 py-2 px-3 text-sm rounded-lg border transition-colors cursor-pointer font-medium ${
        prefs.theme === t
          ? 'bg-accent text-black border-accent'
          : 'bg-surface border-line-strong text-ink-muted hover:text-white'
      }`}
      aria-pressed={prefs.theme === t}
    >
      {label}
    </button>
  );

  const langBtn = (l: Lang, label: string) => (
    <button
      key={l}
      type="button"
      onClick={() => update({ lang: l })}
      className={`flex-1 py-2 px-3 text-sm rounded-lg border transition-colors cursor-pointer font-medium ${
        prefs.lang === l
          ? 'bg-accent text-black border-accent'
          : 'bg-surface border-line-strong text-ink-muted hover:text-white'
      }`}
      aria-pressed={prefs.lang === l}
    >
      {label}
    </button>
  );

  return (
    <section className="space-y-4" aria-labelledby="prefs-title">
      <div>
        <h2 id="prefs-title" className="text-xl font-bold text-white">
          Preferencias de accesibilidad
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Se guardan en este navegador y se aplican a toda la app.
        </p>
      </div>

      <div className="bg-surface border border-line rounded-2xl divide-y divide-line">

        {/* — Tema — */}
        <div className="px-5 py-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-white">Tema</p>
            <p className="text-sm text-ink-muted">Apariencia general de la interfaz.</p>
          </div>
          <div className="flex gap-2">
            {themeBtn('dark', '🌙 Oscuro')}
            {themeBtn('light', '☀️ Claro')}
            {themeBtn('system', '⚙️ Sistema')}
          </div>
        </div>

        {/* — Tamaño de texto — */}
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Tamaño del texto</p>
            <p className="text-sm text-ink-muted">{SCALE_LABELS[prefs.scale]}</p>
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="Tamaño del texto">
            <button
              type="button"
              className={btn}
              aria-label="Texto más pequeño"
              disabled={idx <= 0}
              onClick={() => update({ scale: SCALES[idx - 1] })}
            >
              A−
            </button>
            <button
              type="button"
              className={btn}
              disabled={prefs.scale === 1}
              onClick={() => update({ scale: 1 })}
              aria-label="Restablecer tamaño normal"
            >
              Normal
            </button>
            <button
              type="button"
              className={btn}
              aria-label="Texto más grande"
              disabled={idx >= SCALES.length - 1}
              onClick={() => update({ scale: SCALES[idx + 1] })}
            >
              A+
            </button>
          </div>
        </div>

        {/* — Fuente dislexia — */}
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Fuente para dislexia</p>
            <p className="text-sm text-ink-muted">Cambia toda la interfaz a OpenDyslexic.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.font === 'dyslexia'}
            aria-label="Usar fuente para dislexia"
            onClick={() => update({ font: prefs.font === 'dyslexia' ? 'brand' : 'dyslexia' })}
            className={`relative w-12 h-7 rounded-full border transition-colors cursor-pointer ${
              prefs.font === 'dyslexia' ? 'bg-accent border-accent' : 'bg-surface-raised border-line-strong'
            }`}
          >
            <span
              className={`absolute top-1 w-5 h-5 rounded-full transition-[left] duration-150 ${
                prefs.font === 'dyslexia' ? 'left-6 bg-black' : 'left-1 bg-ink-muted'
              }`}
            />
          </button>
        </div>

        {/* — Idioma — */}
        <div className="px-5 py-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-white">Idioma / Language</p>
            <p className="text-sm text-ink-muted">Idioma de la interfaz.</p>
          </div>
          <div className="flex gap-2">
            {langBtn('es', '🇲🇽 Español')}
            {langBtn('en', '🇺🇸 English')}
          </div>
        </div>

      </div>
    </section>
  );
};
