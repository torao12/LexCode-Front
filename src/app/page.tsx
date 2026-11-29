'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session';
import { HOME_BY_ROLE, PATHS_BY_ROLE } from '@/lib/routes';
import { LandingView } from '@/components/public/LandingView';
import { AuthView } from '@/components/public/AuthView';
import { AccountStatusView } from '@/components/public/AccountStatusView';
import { LoadingScreen } from '@/components/public/LoadingScreen';

type PublicStage = 'landing' | 'auth';

/**
 * Página pública: landing e inicio de sesión. Con sesión activa manda a cada rol a su
 * área (/alumno, /docente, /admin) y traduce los enlaces viejos con ?seccion=….
 */
export default function HomePage() {
  const { profile } = useSession();
  const router = useRouter();
  const [stage, setStage] = useState<PublicStage>('landing');
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [isNewAccount, setIsNewAccount] = useState(false);

  useEffect(() => {
    if (!profile || profile.status !== 'active') return;
    if (isNewAccount && profile.role === 'student') {
      router.replace('/bienvenida');
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const legacy = params.get('seccion');
    let target = HOME_BY_ROLE[profile.role];
    if (legacy && PATHS_BY_ROLE[profile.role][legacy]) {
      target = PATHS_BY_ROLE[profile.role][legacy];
      const term = params.get('termino');
      if (legacy === 'glosario' && term) target += `?termino=${encodeURIComponent(term)}`;
    }
    router.replace(target);
  }, [profile, isNewAccount, router]);

  if (profile === undefined) return <LoadingScreen />;
  if (profile) return profile.status === 'active' ? <LoadingScreen /> : <AccountStatusView />;

  if (stage === 'landing') {
    return (
      <LandingView
        onStartAdventure={() => {
          setAuthMode('register');
          setStage('auth');
        }}
        onLogin={() => {
          setAuthMode('login');
          setStage('auth');
        }}
      />
    );
  }

  return (
    <AuthView
      initialMode={authMode}
      onBackToLanding={() => setStage('landing')}
      onCompleteAuth={(isNew) => setIsNewAccount(isNew)}
    />
  );
}
