'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { del, get, set } from 'idb-keyval';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ehFalhaApi } from '@burpay/contracts';
import { registrarMutacoesPersistentes } from '@/data/agenda/agenda.hooks';
import { ligarDetectorDeRede } from '@/data/rede/rede';
import { capturarInstalacao } from '@/lib/pwa/instalacao';

const UM_DIA = 24 * 60 * 60 * 1000;

function criarCliente() {
  if (typeof window !== 'undefined') ligarDetectorDeRede();
  const cliente = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: UM_DIA,
        retry: (tentativas, erro) =>
          tentativas < 1 && !(ehFalhaApi(erro) && erro.codigo === 'SEM_PERMISSAO'),
        refetchOnWindowFocus: true,
      },
    },
  });
  registrarMutacoesPersistentes(cliente);
  return cliente;
}

/** TanStack Query com cache persistido em IndexedDB e nuqs (ADR 0013). */
export function Provedores({ escopo, children }: { escopo: string; children: ReactNode }) {
  const [cliente] = useState(criarCliente);
  useEffect(capturarInstalacao, []);
  // Relógio simulado mudou (barra de desenvolvimento): os dados dependem da hora, busca de novo.
  useEffect(() => {
    const refazer = () => void cliente.invalidateQueries();
    window.addEventListener('burpay:relogio', refazer);
    return () => window.removeEventListener('burpay:relogio', refazer);
  }, [cliente]);
  const [persister] = useState(() =>
    createAsyncStoragePersister({
      storage:
        typeof window === 'undefined' ? undefined : { getItem: get, setItem: set, removeItem: del },
      key: `burpay:query:${escopo}`,
    }),
  );
  return (
    <PersistQueryClientProvider
      client={cliente}
      persistOptions={{
        persister,
        maxAge: UM_DIA,
        buster: process.env.NEXT_PUBLIC_VERSAO ?? 'dev',
      }}
      // Check-ins feitos sem internet voltam do IndexedDB e são enviados ao reconectar.
      onSuccess={() => cliente.resumePausedMutations()}
    >
      <NuqsAdapter>{children}</NuqsAdapter>
    </PersistQueryClientProvider>
  );
}
