'use client';

import React from 'react';
import { LexCodeLogo } from '@/components/brand/LexCodeLogo';

export const LoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-5" role="status">
    <LexCodeLogo size="lg" layout="vertical" />
    <div className="w-8 h-8 rounded-full border-2 border-line border-t-accent animate-spin" aria-hidden="true" />
    <span className="sr-only">Cargando LexCode…</span>
  </div>
);
