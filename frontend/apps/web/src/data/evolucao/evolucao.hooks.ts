'use client';

import { useQuery } from '@tanstack/react-query';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

/** Evolução do aluno: sequência, mapa, conquistas e ranking. */
export function useEvolucao() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.evolucao(slug, conta),
    queryFn: () => servicos.evolucao.resumo(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

/** Uma conquista do catálogo, com o seu progresso. */
export function useConquista(id: string) {
  const q = useEvolucao();
  return { ...q, conquista: q.data?.conquistas?.find((c) => c.id === id) ?? null };
}
