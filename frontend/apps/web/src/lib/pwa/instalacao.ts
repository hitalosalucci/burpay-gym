'use client';

import { useSyncExternalStore } from 'react';

interface EventoDeInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let pendente: EventoDeInstalacao | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

/** Guarda o convite de instalação do Chrome (Android), que chega uma vez logo no carregamento. */
export function capturarInstalacao(): () => void {
  const aoOferecer = (e: Event) => {
    e.preventDefault();
    pendente = e as EventoDeInstalacao;
    avisar();
  };
  const aoInstalar = () => {
    pendente = null;
    avisar();
  };
  window.addEventListener('beforeinstallprompt', aoOferecer);
  window.addEventListener('appinstalled', aoInstalar);
  return () => {
    window.removeEventListener('beforeinstallprompt', aoOferecer);
    window.removeEventListener('appinstalled', aoInstalar);
  };
}

/** Instalação direta, quando o navegador oferece (Android). null no iPhone e no desktop sem suporte. */
export function useInstalarDireto(): (() => Promise<boolean>) | null {
  const disponivel = useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => pendente !== null,
    () => false,
  );
  if (!disponivel) return null;
  return async () => {
    const e = pendente;
    if (!e) return false;
    await e.prompt();
    const { outcome } = await e.userChoice;
    pendente = null;
    avisar();
    return outcome === 'accepted';
  };
}

const MODO_APP = '(display-mode: standalone)';

/** Está aberto como app instalado? */
export function useAppInstalado(): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(MODO_APP);
      m.addEventListener('change', avisar);
      return () => m.removeEventListener('change', avisar);
    },
    () =>
      window.matchMedia(MODO_APP).matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
    () => false,
  );
}

/**
 * Guarda no aparelho os arquivos do app instalado (manifest e ícones), pela regra de cache do
 * service worker (mensagem CACHE_URLS do Serwist). O resto do build já vem no pré-cache.
 */
export async function guardarArquivosDoApp(urls: string[]): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const registro = await navigator.serviceWorker.ready;
  registro.active?.postMessage({ type: 'CACHE_URLS', payload: { urlsToCache: urls } });
}
