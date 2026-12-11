'use client';

import { useEffect, type ReactNode } from 'react';
import { SerwistProvider, useSerwist } from '@serwist/turbopack/react';
import { useToast } from '@burpay/ui';

/** Registra o service worker em /sw.js (escopo /). Desligado em `next dev` (ADR 0005). */
export function ProvedorPwa({ children }: { children: ReactNode }) {
  return (
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV === 'development'}
      options={{ scope: '/' }}
      reloadOnOnline={false}
    >
      {children}
      <AvisoDeAtualizacao />
    </SerwistProvider>
  );
}

/** Versão nova esperando: toast "Nova versão disponível · ATUALIZAR". */
function AvisoDeAtualizacao() {
  const { serwist } = useSerwist();
  const { mostrar } = useToast();
  useEffect(() => {
    if (!serwist) return;
    const aoEsperar = () =>
      mostrar({
        texto: 'Nova versão disponível.',
        duracao: 0,
        acao: {
          rotulo: 'ATUALIZAR',
          aoClicar: () => {
            serwist.addEventListener('controlling', () => window.location.reload());
            serwist.messageSkipWaiting();
          },
        },
      });
    serwist.addEventListener('waiting', aoEsperar);
    return () => serwist.removeEventListener('waiting', aoEsperar);
  }, [serwist, mostrar]);
  return null;
}
