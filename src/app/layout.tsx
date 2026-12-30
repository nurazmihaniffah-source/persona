import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { LocaleProvider } from '@/context/LocaleContext';
import { AuthProvider } from '@/context/AuthContext';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PERSONA — AI Personal Color, Hijab & Modest Style Atelier',
  description:
    'Platform analisis warna personal, warna & gaya hijab sesuai bentuk wajah, makeup, dan panduan modest fashion berbasis AI khusus wanita berhijab — cukup dari 1 foto wajah.',
  keywords: [
    'personal color analysis Indonesia',
    'analisis warna hijab AI',
    'personal styling hijab',
    'modest fashion Indonesia',
    'face shape hijab style',
    'makeup color palette',
    'PERSONA',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-charcoal antialiased selection:bg-nude/40 selection:text-espresso-deep">
        <LocaleProvider>
          <AuthProvider>{children}</AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
