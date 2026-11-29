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

export const metadata: Metadata = {
  title: 'LexCode — Ética, Legislación y Ciberseguridad',
  description:
    'Plataforma web educativa y gamificada de ética profesional, legislación tecnológica y ciberseguridad para ingeniería.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`dark ${montserrat.variable} ${poppins.variable} ${lora.variable}`}>
      <body className={`font-sans bg-[#000000] text-white antialiased overflow-x-hidden`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
