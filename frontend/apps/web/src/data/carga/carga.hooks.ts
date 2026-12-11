'use client';

import { useIsFetching } from '@tanstack/react-query';

/** Nenhuma consulta em andamento: a abertura da marca pode sair (ADR 0023). */
export function useNadaCarregando(): boolean {
  return useIsFetching() === 0;
}
