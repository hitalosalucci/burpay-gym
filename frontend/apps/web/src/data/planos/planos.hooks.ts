'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DadosCartao, MotivoDeCancelamento } from '@burpay/contracts';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

const CINCO_MIN = 5 * 60 * 1000;

/** Planos à venda no app (vitrine do cadastro e da troca de plano). */
export function useVitrineDePlanos() {
  const { academia } = useAcademiaAtual();
  return useQuery({
    queryKey: chaves.planos.vitrine(academia.endereco.slug),
    queryFn: () => servicos.planos.listar(academia),
    staleTime: CINCO_MIN,
  });
}

/** Plano do aluno logado, com o uso da semana. */
export function useMeuPlano() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.meuPlano(slug, conta),
    queryFn: () => servicos.planos.meu(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

export function useCombinarNaRecepcao() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: () => servicos.planos.combinarNaRecepcao(ctx!),
    onSettled: () => cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) }),
  });
}

/** Cobranças pagas (histórico do Meu plano). */
export function useHistoricoDePagamentos() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.historico(slug, conta),
    queryFn: () => servicos.planos.historico(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

function useMudarPlano<T, R>(
  fazer: (ctx: NonNullable<ReturnType<typeof useContextoDoAluno>>, v: T) => Promise<R>,
) {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: (v: T) => fazer(ctx!, v),
    onSettled: () => cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) }),
  });
}

export const useSubirNoCartao = () =>
  useMudarPlano((ctx, planoId: string) => servicos.planos.subirNoCartao(ctx, planoId));
export const useCancelarRecorrencia = () =>
  useMudarPlano((ctx, motivo: MotivoDeCancelamento) => servicos.planos.cancelar(ctx, motivo));
export const useReativarRecorrencia = () =>
  useMudarPlano((ctx, _: void) => servicos.planos.reativar(ctx));
export const useUsarCartao = () =>
  useMudarPlano((ctx, cartao: DadosCartao) => servicos.planos.usarCartao(ctx, cartao));
