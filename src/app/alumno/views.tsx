'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from '@/lib/session';
import { STUDENT_PATHS } from '@/lib/routes';
import { DashboardStudent } from '@/components/student/DashboardStudent';
import { DilemasView } from '@/components/student/DilemasView';
import { ActividadesView } from '@/components/student/ActividadesView';
import { GlosarioView } from '@/components/student/GlosarioView';
import { InsigniasView } from '@/components/student/InsigniasView';
import { ChatbotLexisView } from '@/components/student/ChatbotLexisView';
import { PerfilView } from '@/components/student/PerfilView';
import { BusquedaView } from '@/components/student/BusquedaView';

/* Cada página del alumno conecta su vista con el progreso compartido y la URL. */

const glossaryHref = (term: string) => `${STUDENT_PATHS.glosario}?termino=${encodeURIComponent(term)}`;
const lexisHref = (q: string) => `${STUDENT_PATHS.chatbot}?pregunta=${encodeURIComponent(q)}`;

export function StudentInicio() {
  const { profile } = useSession();
  const router = useRouter();
  if (!profile) return null;
  const firstName = profile.full_name.split(' ')[0] || profile.username;
  return <DashboardStudent userName={firstName} onNavigate={(r) => router.push(STUDENT_PATHS[r])} />;
}

export function StudentDilemas() {
  return <DilemasView />;
}

export function StudentActividades() {
  return <ActividadesView />;
}

export function StudentGlosario() {
  const params = useSearchParams();
  const router = useRouter();
  return (
    <GlosarioView
      externalSearch={params.get('termino') ?? ''}
      onAskLexis={(q) => router.push(lexisHref(q))}
    />
  );
}

export function StudentInsignias() {
  return <InsigniasView />;
}

export function StudentLexis() {
  const { profile } = useSession();
  const params = useSearchParams();
  const router = useRouter();
  if (!profile) return null;
  return (
    <ChatbotLexisView
      userName={profile.full_name}
      initialPrompt={params.get('pregunta') ?? ''}
      onConsumePrompt={() => router.replace(STUDENT_PATHS.chatbot)}
      onOpenGlossary={(term) => router.push(glossaryHref(term))}
    />
  );
}

export function StudentPerfil() {
  return <PerfilView />;
}

export function StudentBusqueda() {
  const params = useSearchParams();
  const router = useRouter();
  return (
    <BusquedaView
      query={params.get('q') ?? ''}
      onOpenGlossary={(term) => router.push(glossaryHref(term))}
      onAskLexis={(q) => router.push(lexisHref(q))}
      onNavigate={(r) => router.push(STUDENT_PATHS[r])}
    />
  );
}
