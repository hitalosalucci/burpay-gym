'use client';

import type { ReactNode } from 'react';
import { LazyMotion, m, useReducedMotion } from 'motion/react';

const recursos = () => import('motion/react').then((mod) => mod.domAnimation);

/**
 * Confirmação do check-in: o selo entra com leve escala e giro (ADR 0010).
 * Com movimento reduzido, só aparece (opacidade).
 */
export function Carimbo({ children, className }: { children: ReactNode; className?: string }) {
  const reduzir = useReducedMotion();
  return (
    <LazyMotion features={recursos} strict>
      <m.span
        aria-hidden
        className={className}
        initial={reduzir ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: 6 }}
        animate={reduzir ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -6 }}
        transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </m.span>
    </LazyMotion>
  );
}
