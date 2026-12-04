'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Send, ThumbsUp, ThumbsDown, Trash2 } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import type { LexisReply } from '@/lib/types';
import { LexisMascot } from '@/components/brand/LexisMascot';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  messageId?: number;
  legalReference?: LexisReply['legalReference'];
  glossarySlug?: string | null;
  suggestions?: string[];
  feedback?: boolean;
  isError?: boolean;
}

interface ChatbotLexisViewProps {
  userName: string;
  initialPrompt?: string;
  /** Se llama cuando el prompt inicial ya se envió (para no repetirlo). */
  onConsumePrompt?: () => void;
  /** Abre el glosario buscando ese término. */
  onOpenGlossary: (term: string) => void;
}

interface HistoryItem {
  id: number;
  user_text: string;
  was_helpful: boolean | null;
  created_at: string;
  answer: { body: string; expression: string } | null;
}

interface Suggestion {
  id: string;
  name: string;
  suggested_question: string;
}

const BotAvatar: React.FC<{ small?: boolean }> = ({ small }) => (
  <div
    className={`${small ? 'w-9 h-10 mt-1' : 'w-11 h-12'} rounded-xl bg-surface-sunken border border-line flex items-center justify-center shrink-0 overflow-hidden`}
  >
    <LexisMascot expression="explaining" animated={false} className={small ? 'w-8 h-9' : 'w-10 h-11'} />
  </div>
);

export const ChatbotLexisView: React.FC<ChatbotLexisViewProps> = ({
  userName,
  initialPrompt = '',
  onConsumePrompt,
  onOpenGlossary,
}) => {
  const firstName = userName.split(' ')[0] || userName;
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-welcome',
      sender: 'bot',
      text: `¡Hola, ${firstName}! Soy Lexis y te ayudo a entender la ley que aplica a tu caso.\n¿Tienes alguna duda sobre ética, legislación de TI o ciberseguridad?`,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  // Evita enviar dos veces la misma pregunta inicial (React monta dos veces en desarrollo).
  const sentPromptRef = useRef<string | null>(null);

  const [confirmClear, setConfirmClear] = useState(false);

  // Conversaciones anteriores (las más recientes), debajo del saludo.
  useEffect(() => {
    api<{ items: HistoryItem[] }>('/lexis/history?pageSize=20')
      .then(({ items }) => {
        if (!items.length) return;
        setMessages((prev) => {
          const existing = new Set(prev.map((m) => m.id));
          const past: ChatMessage[] = [];
          [...items].reverse().forEach((h) => {
            if (existing.has(`b-${h.id}`)) return;
            past.push({ id: `hu-${h.id}`, sender: 'user', text: h.user_text });
            past.push({
              id: `b-${h.id}`,
              sender: 'bot',
              text: h.answer?.body ?? 'Todavía no tenía una respuesta para esto.',
              messageId: h.id,
              feedback: h.was_helpful ?? undefined,
            });
          });
          return [prev[0], ...past, ...prev.slice(1)];
        });
      })
      .catch(() => undefined);
  }, []);

  const clearHistory = async () => {
    try {
      await api('/lexis/history', { method: 'DELETE' });
      setMessages((prev) => [prev[0]]);
    } catch (err) {
      setMessages((prev) => [...prev, { id: `e-${Date.now()}`, sender: 'bot', text: errorMessage(err), isError: true }]);
    } finally {
      setConfirmClear(false);
    }
  };

  useEffect(() => {
    api<Suggestion[]>('/lexis/suggestions')
      .then((rows) => setSuggestions(rows.slice(0, 4)))
      .catch(() => setSuggestions([]));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const ask = async (query: string) => {
    const clean = query.trim();
    if (!clean || sending) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: clean }]);
    setSending(true);
    try {
      const r = await api<LexisReply>('/lexis/ask', { method: 'POST', body: { text: clean } });
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${r.messageId}`,
          sender: 'bot',
          text: r.body,
          messageId: r.messageId,
          legalReference: r.legalReference,
          glossarySlug: r.glossarySlug,
          suggestions: r.found ? [] : r.suggestions,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, sender: 'bot', text: errorMessage(err), isError: true },
      ]);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (initialPrompt.trim() && sentPromptRef.current !== initialPrompt) {
      sentPromptRef.current = initialPrompt;
      void ask(initialPrompt);
      onConsumePrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const sendFeedback = async (msg: ChatMessage, helpful: boolean) => {
    if (!msg.messageId) return;
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, feedback: helpful } : m)));
    try {
      await api(`/lexis/messages/${msg.messageId}/feedback`, { method: 'POST', body: { helpful } });
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, feedback: undefined } : m)));
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    void ask(inputText);
    setInputText('');
  };

  return (
    <div className="max-w-5xl space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Lexis</h1>
        <p className="text-sm text-ink-muted mt-1">
          Te orienta con base en la ley mexicana; no sustituye la asesoría de un abogado.
        </p>
      </div>

      <div className="bg-surface-sunken border border-line rounded-2xl overflow-hidden flex flex-col min-h-[400px] sm:min-h-[540px] justify-between">
        {/* Cabecera del bot */}
        <div className="bg-surface border-b border-line px-6 py-4 flex items-center gap-3.5">
          <BotAvatar />
          <div className="flex-1">
            <div className="text-sm font-bold text-white">Lexis</div>
            <div className="text-xs text-accent flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span>En línea</span>
            </div>
          </div>
          {messages.length > 1 &&
            (confirmClear ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink-muted">¿Borrar la conversación?</span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-white cursor-pointer"
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={() => void clearHistory()}
                  className="px-3 py-1.5 rounded-lg bg-danger text-black font-bold cursor-pointer"
                >
                  Sí, borrar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 text-xs text-ink-subtle hover:text-danger cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Borrar historial
              </button>
            ))}
        </div>

        {/* Mensajes */}
        <div className="flex-1 p-3.5 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-h-[55dvh] sm:max-h-[560px]" aria-live="polite">
          {messages.map((msg) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="bg-accent text-black font-semibold text-xs sm:text-sm leading-relaxed px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl w-[78%] sm:w-auto sm:max-w-md break-words">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3.5">
                  <BotAvatar small />

                  <div className="bg-surface border border-line rounded-2xl px-4 py-3 sm:px-5 sm:py-4 min-w-0 w-[78%] sm:w-auto sm:max-w-md break-words space-y-2.5">
                    <p
                      className={`text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                        msg.isError ? 'text-danger' : 'text-ink-soft'
                      }`}
                    >
                      {msg.text}
                    </p>

                    {msg.legalReference && (
                    <p className="text-xs text-ink-subtle">
                      Fundamento:{' '}
                      {msg.legalReference.url ? (
                        <a
                          href={msg.legalReference.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink-muted underline hover:text-white"
                        >
                          {msg.legalReference.law}
                          {msg.legalReference.article ? `, ${msg.legalReference.article}` : ''}
                        </a>
                      ) : (
                        <>
                          {msg.legalReference.law}
                          {msg.legalReference.article ? `, ${msg.legalReference.article}` : ''}
                        </>
                      )}
                    </p>
                  )}

                  {msg.glossarySlug && (
                    <button
                      type="button"
                      onClick={() => onOpenGlossary(msg.glossarySlug!.replace(/-/g, ' '))}
                      className="text-xs font-bold text-accent hover:underline block cursor-pointer"
                    >
                      Ver definición en Glosario
                    </button>
                  )}

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => void ask(sug)}
                          className="text-xs px-3 py-1.5 rounded-full border border-accent text-accent hover:bg-accent-soft cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.messageId && (
                    <div className="flex items-center gap-2 pt-1 text-xs text-ink-subtle">
                      <span>¿Te sirvió?</span>
                      <button
                        type="button"
                        aria-label="Sí me sirvió"
                        aria-pressed={msg.feedback === true}
                        onClick={() => void sendFeedback(msg, true)}
                        className={`p-1 rounded cursor-pointer ${msg.feedback === true ? 'text-accent' : 'hover:text-white'}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="No me sirvió"
                        aria-pressed={msg.feedback === false}
                        onClick={() => void sendFeedback(msg, false)}
                        className={`p-1 rounded cursor-pointer ${msg.feedback === false ? 'text-danger' : 'hover:text-white'}`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <p className="text-xs text-ink-subtle pl-12" role="status">
              Lexis está escribiendo…
            </p>
          )}

          {messages.length === 1 && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 pl-12">
              {suggestions.map((sug) => (
                <button
                  key={sug.id}
                  type="button"
                  onClick={() => void ask(sug.suggested_question)}
                  className="text-xs px-4 py-2 rounded-full border border-line text-ink-soft hover:border-accent hover:text-accent cursor-pointer"
                >
                  {sug.suggested_question}
                </button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Barra inferior de envío */}
        <form onSubmit={handleSend} className="p-4 border-t border-line bg-surface-sunken">
          <div className="flex items-center justify-between gap-2 sm:gap-3 bg-surface-sunken border border-line rounded-full pl-4 sm:pl-5 pr-2 py-2 min-w-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escribe tu consulta legal o caso de estudio..."
              aria-label="Escribe tu consulta legal o caso de estudio"
              maxLength={500}
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-ink-subtle focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Enviar consulta"
              disabled={sending}
              className="w-9 h-9 rounded-full bg-accent text-black flex items-center justify-center hover:brightness-105 transition shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
