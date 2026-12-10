'use client';

import { useQuery } from '@tanstack/react-query';
import { chaves } from '../chaves';
import { servicos } from '../servicos';
import { useAcademiaAtual } from '@/lib/academia/contexto';

const CINCO_MIN = 5 * 60 * 1000;

/** Academia atual com regras e modalidades. */
export function useAcademia() {
  const { academia } = useAcademiaAtual();
  return useQuery({
    queryKey: chaves.academias.porSlug(academia.endereco.slug),
    queryFn: () => servicos.academias.porSlug(academia.endereco.slug),
    staleTime: CINCO_MIN,
  });
}

/** Busca do box por código ou nome. */
export function useBuscaDeAcademias(termo: string) {
  return useQuery({
    queryKey: chaves.academias.busca(termo.trim().toLowerCase()),
    queryFn: () => servicos.academias.buscar(termo),
    enabled: termo.trim().length >= 2,
    staleTime: CINCO_MIN,
  });
}
