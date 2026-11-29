'use client';

import React, { useEffect, useState } from 'react';

type FontChoice = 'brand' | 'dyslexia';
interface Prefs {
  font: FontChoice;
  scale: number;
}

const KEY = 'lexcode.prefs';
const SCALES = [0.875, 1, 1.125, 1.25];
const DEFAULTS: Prefs = { font: 'brand', scale: 1 };

function readPrefs(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Prefs>;
    return {
      font: raw.font === 'dyslexia' ? 'dyslexia' : 'brand',
      scale: SCALES.includes(Number(raw.scale)) ? Number(raw.scale) : 1,
    };
  } catch {
    return DEFAULTS;
  }
}

function applyPrefs(p: Prefs) {
  const root = document.documentElement;
  if (p.font === 'dyslexia') root.dataset.font = 'dyslexia';
  else delete root.dataset.font;
  root.style.setProperty('--text-scale', String(p.scale));
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Sin almacenamiento (modo privado): la preferencia dura hasta recargar.
  }
}

/** Tamaño de texto y fuente para dislexia; se guardan en este navegador. */
export const ReadingPreferences: React.FC = () => {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);

  useEffect(() => {
    // Lee lo guardado al montar: localStorage no existe en el servidor.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(readPrefs());
  }, []);

  const update = (patch: Partial<Prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyPrefs(next);
  };

  const idx = SCALES.indexOf(prefs.scale);
  const btn =
    'h-10 min-w-10 px-3 rounded-lg border border-line-strong text-sm font-semibold text-white hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';

  return (
    <section className="space-y-4" aria-labelledby="prefs-title">
      <div>
        <h2 id="prefs-title" className="text-xl font-bold text-white">
          Preferencias de lectura
        </h2>
        <p className="text-sm text-ink-muted mt-1">Se guardan en este navegador y se aplican a toda la app.</p>
      </div>

      <div className="bg-surface border border-line rounded-2xl divide-y divide-line">
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Tamaño del texto</p>
            <p className="text-sm text-ink-muted">{Math.round(prefs.scale * 100)} %</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={btn}
              aria-label="Texto más pequeño"
              disabled={idx <= 0}
              onClick={() => update({ scale: SCALES[idx - 1] })}
            >
              A−
            </button>
            <button type="button" className={btn} disabled={prefs.scale === 1} onClick={() => update({ scale: 1 })}>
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
      </div>
    </section>
  );
};
