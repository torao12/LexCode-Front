'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session';
import { HOME_BY_ROLE } from '@/lib/routes';
import { OnboardingView } from '@/components/public/OnboardingView';
import { LoadingScreen } from '@/components/public/LoadingScreen';

/** Bienvenida para alumnos recién registrados. */
export default function WelcomePage() {
  const { profile } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (profile === null) router.replace('/');
    else if (profile && profile.role !== 'student') router.replace(HOME_BY_ROLE[profile.role]);
  }, [profile, router]);

  if (!profile || profile.role !== 'student') return <LoadingScreen />;
  return <OnboardingView onFinishOnboarding={() => router.replace(HOME_BY_ROLE.student)} />;
}
