'use client';

import dynamic from 'next/dynamic';

/**
 * Barra de desenvolvimento carregada à parte, depois da tela: fica fora do pacote principal.
 * @remover-antes-do-lancamento
 */
export const BarraDevSobDemanda = dynamic(() => import('./barra-dev').then((m) => m.BarraDev), {
  ssr: false,
});
