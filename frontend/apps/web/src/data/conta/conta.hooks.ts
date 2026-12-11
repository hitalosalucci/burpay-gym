'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PreferenciasDeAviso } from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

export function useDadosDaConta() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.dados(slug, conta),
    queryFn: () => servicos.conta.dados(ctx!),
    enabled: !!ctx,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePreferencias() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.preferencias(slug, conta),
    queryFn: () => servicos.conta.preferencias(ctx!),
    enabled: !!ctx,
  });
}

/** Salva na hora, com o interruptor já mudado na tela (volta se falhar). */
export function useSalvarPreferencias() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  const chave = chaves.aluno.preferencias(slug, conta);
  return useMutation({
    mutationFn: (p: PreferenciasDeAviso) => servicos.conta.salvarPreferencias(ctx!, p),
    onMutate: async (p) => {
      await cliente.cancelQueries({ queryKey: chave });
      const antes = cliente.getQueryData<PreferenciasDeAviso>(chave);
      cliente.setQueryData(chave, p);
      return { antes };
    },
    onError: (_e, _p, contexto) => {
      if (contexto?.antes) cliente.setQueryData(chave, contexto.antes);
    },
    onSettled: () => cliente.invalidateQueries({ queryKey: chave }),
  });
}
