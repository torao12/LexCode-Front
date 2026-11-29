'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { UserRole } from '@/types/lexcode';
import { useSession } from '@/lib/session';
import { HOME_BY_ROLE, sectionFromPath, TITLES } from '@/lib/routes';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { LoadingScreen } from '@/components/public/LoadingScreen';
import { AccountStatusView } from '@/components/public/AccountStatusView';

/**
 * Marco de cada rol (/alumno, /docente, /admin): comprueba la sesión, manda a cada
 * quien a su área y dibuja el menú lateral y la barra superior.
 */
export function RoleShell({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { profile, logout } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (profile === null) router.replace('/');
    else if (profile && profile.role !== role) router.replace(HOME_BY_ROLE[profile.role]);
  }, [profile, role, router]);

  if (!profile || profile.role !== role) return <LoadingScreen />;
  if (profile.status !== 'active') return <AccountStatusView />;

  const active = sectionFromPath(role, pathname);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/alumno/busqueda?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen bg-canvas text-white flex relative overflow-x-hidden">
      <Sidebar
        role={role}
        active={active}
        userName={profile.full_name}
        onLogout={handleLogout}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <TopBar
          title={TITLES[role][active]}
          searchQuery={query}
          onSearchChange={setQuery}
          onSearchSubmit={role === 'student' ? handleSearch : undefined}
          onOpenMenu={() => setMenuOpen(true)}
        />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-7">{children}</main>
      </div>
    </div>
  );
}
