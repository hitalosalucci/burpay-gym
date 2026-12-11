'use client';

import { useQuery } from '@tanstack/react-query';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

/** Avisos não lidos e o destaque do início. */
export function useResumoDeAvisos() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.avisos(slug, conta),
    queryFn: () => servicos.avisos.resumo(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}
