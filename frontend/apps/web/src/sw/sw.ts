/// <reference lib="webworker" />
import { defaultCache } from '@serwist/turbopack/worker';
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkOnly,
  Serwist,
  type PrecacheEntry,
  type SerwistGlobalConfig,
} from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Service worker (ADR 0005). O offline de verdade fica no TanStack Query (IndexedDB);
 * aqui só o pré-cache do build, ícones e a regra de nunca guardar escrita.
 */
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // Atualização só quando a pessoa toca em ATUALIZAR.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // Check-in, pagamento e qualquer escrita: nunca em cache.
    { matcher: ({ request }) => request.method !== 'GET', handler: new NetworkOnly() },
    { matcher: ({ url }) => url.pathname.startsWith('/api/'), handler: new NetworkOnly() },
    {
      matcher: ({ url }) => /\/icones\/[^/]+$/.test(url.pathname),
      handler: new CacheFirst({
        cacheName: 'icones-da-academia',
        plugins: [new ExpirationPlugin({ maxAgeSeconds: 7 * 24 * 60 * 60 })],
      }),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();

// ATUALIZAR no toast manda SKIP_WAITING: a versão nova assume e a página recarrega.
self.addEventListener('message', (evento) => {
  if ((evento.data as { type?: string } | null)?.type === 'SKIP_WAITING') void self.skipWaiting();
});
