'use client';

import { useEffect } from 'react';
import { sentidoDoDeslize } from './gestos';

/** Faixa da borda esquerda onde o gesto começa (px). */
const BORDA = 24;

/**
 * Voltar arrastando da borda esquerda, só no app instalado no iPhone: lá o sistema não tem esse
 * gesto. No navegador e no Android o sistema já faz isso, e repetir daria dois "voltar".
 * Usa o botão de voltar da tela (`data-voltar`); a tela segue o dedo enquanto arrasta.
 */
export function GestoDeVoltar() {
  useEffect(() => {
    const standaloneIos = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standaloneIos) return;

    let inicio: { x: number; y: number } | null = null;
    let tela: HTMLElement | null = null;
    let quadro = 0;

    const mover = (dx: number) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        if (tela) tela.style.transform = dx > 0 ? `translateX(${Math.min(dx, 160) * 0.5}px)` : '';
      });
    };
    const soltar = () => {
      cancelAnimationFrame(quadro);
      if (tela) tela.style.transform = '';
      inicio = null;
      tela = null;
    };

    const comecar = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || e.touches.length !== 1 || t.clientX > BORDA) return;
      if (!document.querySelector('[data-voltar]')) return;
      inicio = { x: t.clientX, y: t.clientY };
      tela = document.querySelector<HTMLElement>('main[data-tela]');
    };
    const arrastar = (e: TouchEvent) => {
      const t = e.touches[0];
      if (inicio && t) mover(t.clientX - inicio.x);
    };
    const terminar = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      const sentido =
        inicio && t ? sentidoDoDeslize(t.clientX - inicio.x, t.clientY - inicio.y) : null;
      soltar();
      if (sentido === 'direita') document.querySelector<HTMLElement>('[data-voltar]')?.click();
    };

    document.addEventListener('touchstart', comecar, { passive: true });
    document.addEventListener('touchmove', arrastar, { passive: true });
    document.addEventListener('touchend', terminar, { passive: true });
    document.addEventListener('touchcancel', soltar, { passive: true });
    return () => {
      soltar();
      document.removeEventListener('touchstart', comecar);
      document.removeEventListener('touchmove', arrastar);
      document.removeEventListener('touchend', terminar);
      document.removeEventListener('touchcancel', soltar);
    };
  }, []);
  return null;
}
