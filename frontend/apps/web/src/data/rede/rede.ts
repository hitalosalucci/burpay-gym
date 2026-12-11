'use client';

import { onlineManager } from '@tanstack/react-query';
import { lerFalhas } from '../mock/infra.mock';

/**
 * Conexão do app para o TanStack Query: a do navegador e, com mocks, a falha "sem internet"
 * da barra de desenvolvimento. Sem conexão, consultas usam o cache e mutações ficam pausadas.
 */
export function ligarDetectorDeRede(): void {
  onlineManager.setEventListener((definir) => {
    const atualizar = () => definir(navigator.onLine && !lerFalhas().semInternet);
    atualizar();
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    window.addEventListener('burpay:falhas', atualizar);
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
      window.removeEventListener('burpay:falhas', atualizar);
    };
  });
}
