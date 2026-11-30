'use client';

import React, { useState } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { Button, Notice, inputBase, useApiData } from '@/components/ui';

interface RoleRequest {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_note: string | null;
  created_at: string;
}

/** Banner que aparece en el dashboard del alumno para solicitar rol docente. */
export const RoleRequestBanner: React.FC = () => {
  const { data: existing, loading, reload } = useApiData<RoleRequest | null>('/role-requests');

  const [open, setOpen] = useState(false);
  const [institution, setInstitution] = useState('');
  const [subjectArea, setSubjectArea] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  if (loading) return null;

  if (existing?.status === 'approved') return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await api('/role-requests', {
        method: 'POST',
        body: { institution: institution.trim(), subjectArea: subjectArea.trim(), message: message.trim() },
      });
      setNotice({ kind: 'ok', text: 'Tu solicitud fue enviada. Te avisaremos cuando el administrador la revise.' });
      setOpen(false);
      setInstitution('');
      setSubjectArea('');
      setMessage('');
      reload();
    } catch (err) {
      setNotice({ kind: 'error', text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  if (existing?.status === 'rejected') {
    return (
      <div className="bg-surface border border-line rounded-2xl p-5 space-y-3">
        <div className="flex items-start gap-3">
          <GraduationCap className="size-5 text-ink-muted mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="font-medium text-sm">Tu solicitud de docente fue rechazada</p>
            {existing.rejection_note && (
              <p className="text-sm text-ink-muted">{existing.rejection_note}</p>
            )}
          </div>
        </div>
        {notice && <Notice kind={notice.kind} text={notice.text} />}
        {!open ? (
          <Button variant="outline" small onClick={() => setOpen(true)}>
            Volver a solicitar
          </Button>
        ) : (
          <RequestForm
            institution={institution}
            subjectArea={subjectArea}
            message={message}
            busy={busy}
            onInstitution={setInstitution}
            onSubjectArea={setSubjectArea}
            onMessage={setMessage}
            onSubmit={submit}
            onCancel={() => setOpen(false)}
          />
        )}
      </div>
    );
  }

  if (existing?.status === 'pending') {
    return (
      <div className="bg-surface border border-line rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <GraduationCap className="size-5 text-ink-muted shrink-0" />
          <p className="text-sm text-ink-muted">
            Tu solicitud de acceso docente está{' '}
            <span className="font-medium text-ink">en revisión</span>.
            Te avisaremos cuando el administrador la procese.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-line rounded-2xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <GraduationCap className="size-5 text-ink-muted mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">¿Eres docente?</p>
            <p className="text-sm text-ink-muted mt-0.5">
              Solicita acceso para crear grupos, publicar quizzes y dar seguimiento a tus alumnos.
            </p>
          </div>
        </div>
        {open && (
          <button
            onClick={() => setOpen(false)}
            className="text-ink-muted hover:text-ink transition-colors shrink-0"
            aria-label="Cerrar"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {notice && <Notice kind={notice.kind} text={notice.text} />}

      {!open ? (
        <Button variant="outline" small onClick={() => setOpen(true)}>
          Solicitar acceso docente
        </Button>
      ) : (
        <RequestForm
          institution={institution}
          subjectArea={subjectArea}
          message={message}
          busy={busy}
          onInstitution={setInstitution}
          onSubjectArea={setSubjectArea}
          onMessage={setMessage}
          onSubmit={submit}
          onCancel={() => setOpen(false)}
        />
      )}
    </div>
  );
};

interface FormProps {
  institution: string;
  subjectArea: string;
  message: string;
  busy: boolean;
  onInstitution: (v: string) => void;
  onSubjectArea: (v: string) => void;
  onMessage: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const RequestForm: React.FC<FormProps> = ({
  institution, subjectArea, message, busy,
  onInstitution, onSubjectArea, onMessage, onSubmit, onCancel,
}) => (
  <form onSubmit={onSubmit} className="space-y-3 pt-1">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label htmlFor="rr-institution" className="block text-xs text-ink-muted mb-1">
          Institución
        </label>
        <input
          id="rr-institution"
          className={inputBase}
          value={institution}
          onChange={(e) => onInstitution(e.target.value)}
          placeholder="Universidad o escuela"
          required
          minLength={2}
          maxLength={200}
        />
      </div>
      <div>
        <label htmlFor="rr-subject" className="block text-xs text-ink-muted mb-1">
          Área / materia
        </label>
        <input
          id="rr-subject"
          className={inputBase}
          value={subjectArea}
          onChange={(e) => onSubjectArea(e.target.value)}
          placeholder="Ej. Derecho informático"
          required
          minLength={2}
          maxLength={200}
        />
      </div>
    </div>
    <div>
      <label htmlFor="rr-message" className="block text-xs text-ink-muted mb-1">
        ¿Por qué quieres acceso docente?
      </label>
      <textarea
        id="rr-message"
        className={`${inputBase} resize-none`}
        rows={3}
        value={message}
        onChange={(e) => onMessage(e.target.value)}
        placeholder="Cuéntanos un poco sobre tu uso planeado de la plataforma…"
        required
        minLength={10}
        maxLength={1000}
      />
    </div>
    <div className="flex gap-2">
      <Button type="submit" variant="primary" small disabled={busy}>
        {busy ? 'Enviando…' : 'Enviar solicitud'}
      </Button>
      <Button type="button" variant="ghost" small onClick={onCancel} disabled={busy}>
        Cancelar
      </Button>
    </div>
  </form>
);
