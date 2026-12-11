import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

function assinar(avisar: () => void) {
  const m = matchMedia(CONSULTA);
  m.addEventListener('change', avisar);
  return () => m.removeEventListener('change', avisar);
}

/** "Reduzir movimento" ligado no aparelho. No servidor, assume que não. */
export function useSemMovimento(): boolean {
  return useSyncExternalStore(
    assinar,
    () => matchMedia(CONSULTA).matches,
    () => false,
  );
}

const nada = () => () => {};

/** Lê um valor do navegador que só muda por ação nossa (cookie, sessionStorage, atributo). */
export function useDoNavegador<T>(ler: () => T, noServidor: T): T {
  return useSyncExternalStore(nada, ler, () => noServidor);
}
