'use client';

import { useQuery } from '@tanstack/react-query';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

const CINCO_MIN = 5 * 60 * 1000;

/** WOD de hoje (box). */
export function useTreinoDoDia() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.treinoDoDia(slug, conta),
    queryFn: () => servicos.treinos.doDia(ctx!),
    enabled: !!ctx,
    staleTime: CINCO_MIN,
  });
}

/** Ficha atual (academia sem WOD). */
export function useFicha() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.ficha(slug, conta),
    queryFn: () => servicos.treinos.ficha(ctx!),
    enabled: !!ctx,
    staleTime: CINCO_MIN,
  });
}
