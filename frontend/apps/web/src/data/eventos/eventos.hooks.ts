'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PedidoDeInscricao } from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

export function useEventos() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.eventos(slug, conta),
    queryFn: () => servicos.eventos.listar(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

export function useEvento(id: string) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.evento(slug, conta, id),
    queryFn: () => servicos.eventos.evento(ctx!, id),
    enabled: !!ctx,
  });
}

export function useInscrever() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: (pedido: PedidoDeInscricao) => servicos.eventos.inscrever(ctx!, pedido),
    onSettled: () => cliente.invalidateQueries({ queryKey: chaves.aluno.eventos(slug, conta) }),
  });
}
