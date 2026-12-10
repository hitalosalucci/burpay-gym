import { Barlow, Barlow_Condensed } from 'next/font/google';

/** Barlow (texto) e Barlow Condensed (títulos e números), hospedadas com o app (ADR 0006). */
export const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--fonte-barlow',
  display: 'swap',
});

export const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--fonte-barlow-condensed',
  display: 'swap',
});
