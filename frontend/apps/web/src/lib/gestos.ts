'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** Distância mínima (px) e quanto o gesto precisa ser mais horizontal que vertical. */
const DISTANCIA = 64;
const PREDOMINIO = 1.6;

/** O toque começou numa faixa que rola para o lado (dias, filtros)? Ela fica com o gesto. */
function dentroDeRolagemLateral(alvo: EventTarget | null, limite: HTMLElement): boolean {
  for (let el = alvo as HTMLElement | null; el && el !== limite; el = el.parentElement) {
    if (el.dataset?.semDeslize !== undefined) return true;
    const { overflowX } = getComputedStyle(el);
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth) {
      return true;
    }
  }
  return false;
}

export type Sentido = 'esquerda' | 'direita';

/** Decide o gesto pelo deslocamento: `null` se foi curto ou mais vertical (rolagem). */
export function sentidoDoDeslize(dx: number, dy: number): Sentido | null {
  if (Math.abs(dx) < DISTANCIA || Math.abs(dx) < Math.abs(dy) * PREDOMINIO) return null;
  return dx < 0 ? 'esquerda' : 'direita';
}

/**
 * Deslize horizontal com o dedo sobre `ref` (ex.: trocar de dia na agenda). Ouvintes passivos:
 * não atrapalha a rolagem vertical. Mouse e caneta ficam de fora; no computador há botões.
 */
export function useDeslizeHorizontal(
  ref: RefObject<HTMLElement | null>,
  aoDeslizar: (sentido: Sentido) => void,
) {
  const callback = useRef(aoDeslizar);
  useEffect(() => {
    callback.current = aoDeslizar;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inicio: { x: number; y: number } | null = null;

    const comecar = (e: TouchEvent) => {
      const t = e.touches[0];
      inicio =
        e.touches.length === 1 && t && !dentroDeRolagemLateral(e.target, el)
          ? { x: t.clientX, y: t.clientY }
          : null;
    };
    const terminar = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!inicio || !t) return;
      const sentido = sentidoDoDeslize(t.clientX - inicio.x, t.clientY - inicio.y);
      inicio = null;
      if (sentido) callback.current(sentido);
    };
    const cancelar = () => {
      inicio = null;
    };

    el.addEventListener('touchstart', comecar, { passive: true });
    el.addEventListener('touchend', terminar, { passive: true });
    el.addEventListener('touchcancel', cancelar, { passive: true });
    return () => {
      el.removeEventListener('touchstart', comecar);
      el.removeEventListener('touchend', terminar);
      el.removeEventListener('touchcancel', cancelar);
    };
  }, [ref]);
}
