'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { MEMORAMA_CARDS } from '@/data/mockLexCode';
import { MemoramaCard } from '@/types/lexcode';

interface MemoramaGameProps {
  onUpdateXp: (delta: number) => void;
  onCompleteActivity?: (activityId: string) => void;
  onExit: () => void;
}

function shuffleCards(cards: MemoramaCard[]): MemoramaCard[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const MemoramaGame: React.FC<MemoramaGameProps> = ({
  onUpdateXp,
  onCompleteActivity,
  onExit,
}) => {
  const totalPairs = useMemo(
    () => new Set(MEMORAMA_CARDS.map((c) => c.pairId)).size,
    []
  );

  const [deck, setDeck] = useState<MemoramaCard[]>(() => shuffleCards(MEMORAMA_CARDS));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [earnedSessionXp, setEarnedSessionXp] = useState<number>(0);
  const [justMatchedBanner, setJustMatchedBanner] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [completedReported, setCompletedReported] = useState<boolean>(false);

  const isFinished = matchedPairs.length >= totalPairs && totalPairs > 0;

  useEffect(() => {
    if (isFinished) return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isFinished]);

  useEffect(() => {
    if (isFinished && !completedReported) {
      setCompletedReported(true);
      onCompleteActivity?.('memorama');
    }
  }, [isFinished, completedReported, onCompleteActivity]);

  const formatTime = (totalSec: number) => {
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleRestart = () => {
    setDeck(shuffleCards(MEMORAMA_CARDS));
    setFlippedIds([]);
    setMatchedPairs([]);
    setMoves(0);
    setSeconds(0);
    setEarnedSessionXp(0);
    setJustMatchedBanner(false);
    setIsLocked(false);
    setCompletedReported(false);
  };

  const handleCardClick = (id: string, pairId: string) => {
    if (
      isLocked ||
      flippedIds.includes(id) ||
      matchedPairs.includes(pairId) ||
      flippedIds.length >= 2
    ) {
      return;
    }

    const nextFlipped = [...flippedIds, id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      setIsLocked(true);

      const firstCard = deck.find((c) => c.id === nextFlipped[0]);
      const secondCard = deck.find((c) => c.id === nextFlipped[1]);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        const nextMatched = [...matchedPairs, firstCard.pairId];
        setMatchedPairs(nextMatched);
        setJustMatchedBanner(true);
        setEarnedSessionXp((prev) => prev + 50);
        onUpdateXp(50);

        setTimeout(() => {
          setFlippedIds([]);
          setJustMatchedBanner(false);
          setIsLocked(false);
        }, 650);
      } else {
        setJustMatchedBanner(false);
        setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
        }, 850);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 max-w-6xl items-start">
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-ink-muted">Actividades / Memorama</div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs text-ink-muted hover:text-white cursor-pointer"
          >
            ← Volver
          </button>
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Conexiones Legales
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Encuentra el par correcto entre el concepto y su definicion normativa.
          </p>
        </div>

        {isFinished && (
          <div className="bg-accent-soft/65 border-2 border-accent rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-accent">
                ¡Memorama completado!
              </div>
              <p className="text-xs text-ink-soft mt-1">
                Encontraste los {totalPairs} pares en {moves} movimientos ({formatTime(seconds)}) y ganaste +{earnedSessionXp} XP.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="px-4 py-2.5 rounded-xl bg-accent text-black text-xs font-bold hover:brightness-105 transition cursor-pointer"
              >
                Jugar de nuevo
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2.5 rounded-xl bg-surface border border-line text-xs font-bold text-white hover:border-accent transition cursor-pointer"
              >
                Ver actividades
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 pt-1 sm:pt-2">
          {deck.map((card) => {
            const isMatched = matchedPairs.includes(card.pairId);
            const isFlipped = flippedIds.includes(card.id) || isMatched;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.id, card.pairId)}
                className={`h-32 sm:h-44 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center text-center transition cursor-pointer ${
                  isFlipped
                    ? 'bg-accent-soft/55 border-2 border-accent'
                    : 'bg-surface border border-line hover:border-line-strong'
                }`}
              >
                {isFlipped ? (
                  <span
                    className={`leading-snug ${
                      card.side === 'concept'
                        ? 'text-sm font-bold text-accent'
                        : 'text-xs font-medium text-ink-soft'
                    }`}
                  >
                    {card.content}
                  </span>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                    <div className="w-24 h-14 rounded-xl bg-white flex items-center justify-center relative">
                      <span className="w-5 h-6 rounded-full bg-accent mx-1.5" />
                      <span className="w-5 h-6 rounded-full bg-accent mx-1.5" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-4 bg-surface border border-line rounded-2xl p-4 sm:p-7 space-y-4 sm:space-y-6 text-center">
        {justMatchedBanner ? (
          <div className="bg-accent-soft/70 border border-accent rounded-xl p-4">
            <div className="text-base font-bold text-accent">Par Correcto!</div>
            <div className="text-lg font-bold text-white mt-0.5">+ 50 XP</div>
          </div>
        ) : (
          <div>
            <div className="text-xs font-semibold text-ink-muted">Tiempo</div>
            <div className="text-3xl font-bold text-accent mt-1">
              {formatTime(seconds)}
            </div>
          </div>
        )}

        <div>
          <div className="text-xs font-semibold text-ink-muted">Movimientos</div>
          <div className="text-2xl font-bold text-white mt-1">{moves}</div>
        </div>

        <div>
          <div className="text-xs font-semibold text-ink-muted">Pares Encontrados</div>
          <div className="text-2xl font-bold text-white mt-1">
            {matchedPairs.length} / {totalPairs}
          </div>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="w-full py-2.5 rounded-xl bg-surface-raised border border-line text-xs font-semibold text-ink-muted hover:text-white hover:border-accent transition cursor-pointer"
        >
          Reiniciar partida
        </button>
      </div>
    </div>
  );
};
