import type { Metadata } from 'next';
import './globals.css';
import { SessionProvider } from '@/lib/session';

import localFont from 'next/font/local';

// Tipografía del manual de identidad: Montserrat titula, Poppins explica, Lora sentencia.
// Los archivos viven en el repositorio (subconjunto latino) para no depender de Google Fonts.
const montserrat = localFont({
  src: './fonts/montserrat-var.woff2',
  weight: '300 900',
  variable: '--font-montserrat',
  display: 'swap',
});

const poppins = localFont({
  src: [
    { path: './fonts/poppins-300.woff2', weight: '300' },
    { path: './fonts/poppins-400.woff2', weight: '400' },
    { path: './fonts/poppins-500.woff2', weight: '500' },
    { path: './fonts/poppins-700.woff2', weight: '700' },
  ],
  variable: '--font-poppins',
  display: 'swap',
});

const lora = localFont({
  src: [
    { path: './fonts/lora-var.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/lora-italic-var.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-lora',
  display: 'swap',
});

// Opción de lectura para dislexia (Perfil → Preferencias de lectura). Solo se descarga si se usa.
const dyslexic = localFont({
  src: [
    { path: './fonts/opendyslexic-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/opendyslexic-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-dyslexic',
  display: 'swap',
  preload: false,
});

// Aplica las preferencias guardadas antes de pintar, para que no parpadee.
const PREFS_SCRIPT = `try{
  var p=JSON.parse(localStorage.getItem('lexcode.prefs')||'{}');
  var d=document.documentElement;
  if(p.font==='dyslexia')d.dataset.font='dyslexia';
  if(p.scale)d.style.setProperty('--text-scale',String(p.scale));
  var t=p.theme||'dark';
  if(t==='system')t=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
  d.dataset.theme=t;
  if(p.lang)d.lang=p.lang;
}catch(e){}`;

export const metadata: Metadata = {
  title: {
    default: 'LexCode — Ética, legislación y ciberseguridad',
    template: '%s · LexCode',
  },
  description:
    'Plataforma web educativa y gamificada de ética profesional, legislación tecnológica y ciberseguridad para ingeniería.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`dark ${montserrat.variable} ${poppins.variable} ${lora.variable} ${dyslexic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className={`font-sans bg-canvas text-white antialiased overflow-x-hidden`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
