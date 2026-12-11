'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DadosCartao, ReferenciaPagamento } from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

export function useGerarPix() {
  const ctx = useContextoDoAluno();
  return useMutation({
    mutationFn: (referencia: ReferenciaPagamento) => servicos.pagamentos.gerarPix(ctx!, referencia),
  });
}

export function usePagarComCartao() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: ({
      referencia,
      cartao,
    }: {
      referencia: ReferenciaPagamento;
      cartao: DadosCartao;
    }) => servicos.pagamentos.pagarComCartao(ctx!, referencia, cartao),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) }),
  });
}

/** Acompanha um pagamento; consulta a cada 2 s enquanto o Pix está pendente. */
export function useAcompanharPagamento(pagamentoId: string | null) {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  const q = useQuery({
    queryKey: chaves.aluno.pagamento(slug, conta, pagamentoId ?? ''),
    queryFn: () => servicos.pagamentos.acompanhar(ctx!, pagamentoId!),
    enabled: !!ctx && !!pagamentoId,
    refetchInterval: (query) => (query.state.data?.status === 'pendente' ? 2000 : false),
    staleTime: 0,
  });
  const pago = q.data?.status === 'pago';
  useEffect(() => {
    if (pago) void cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) });
  }, [pago, cliente, slug, conta]);
  return q;
}
