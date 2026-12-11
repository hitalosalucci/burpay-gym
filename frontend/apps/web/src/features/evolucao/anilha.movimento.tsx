'use client';

import type { ReactNode } from 'react';
import { LazyMotion, m, useReducedMotion } from 'motion/react';

const recursos = () => import('motion/react').then((mod) => mod.domAnimation);

/**
 * Anilha da conquista: entra girando como quem encaixa a anilha na barra (ADR 0010).
 * Com movimento reduzido, só aparece.
 */
export function AnilhaQueEntra({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduzir = useReducedMotion();
  return (
    <LazyMotion features={recursos} strict>
      <m.div
        aria-hidden
        className={className}
        initial={reduzir ? { opacity: 0 } : { opacity: 0, scale: 0.7, rotate: -90 }}
        animate={reduzir ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
