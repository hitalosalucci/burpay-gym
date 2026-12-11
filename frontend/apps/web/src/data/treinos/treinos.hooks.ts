'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EntradaDeResultado, ExecucaoDaFicha, NovoRecorde } from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

const CINCO_MIN = 5 * 60 * 1000;

/** Resumo do WOD de hoje (início). */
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

/** Resumo da ficha atual (início da academia sem WOD). */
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

/** WODs de hoje com a sua aula e a turma anterior (tela Treino). */
export function useTreinoDeHoje() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.treinoDeHoje(slug, conta),
    queryFn: () => servicos.treinos.deHoje(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

export function useResultadosDaAula(aulaId: string) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.resultados(slug, conta, aulaId),
    queryFn: () => servicos.treinos.resultados(ctx!, aulaId),
    enabled: !!ctx,
  });
}

export function useRegistrarResultado(aulaId: string) {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: (entrada: EntradaDeResultado) =>
      servicos.treinos.registrarResultado(ctx!, aulaId, entrada),
    onSuccess: (r) => cliente.setQueryData(chaves.aluno.resultados(slug, conta, aulaId), r),
    onSettled: () => {
      void cliente.invalidateQueries({ queryKey: chaves.aluno.treinoDoDia(slug, conta) });
      void cliente.invalidateQueries({ queryKey: chaves.aluno.recordes(slug, conta) });
      void cliente.invalidateQueries({ queryKey: chaves.aluno.evolucao(slug, conta) });
    },
  });
}

export function useRecordes() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.recordes(slug, conta),
    queryFn: () => servicos.treinos.recordes(ctx!),
    enabled: !!ctx,
  });
}

export function useNovoRecorde() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: (marca: NovoRecorde) => servicos.treinos.novoRecorde(ctx!, marca),
    onSettled: () => {
      void cliente.invalidateQueries({ queryKey: chaves.aluno.recordes(slug, conta) });
      void cliente.invalidateQueries({ queryKey: chaves.aluno.evolucao(slug, conta) });
    },
  });
}

export function useFichaCompleta() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.fichaCompleta(slug, conta),
    queryFn: () => servicos.treinos.fichaCompleta(ctx!),
    enabled: !!ctx,
    staleTime: CINCO_MIN,
  });
}

export function useExecucaoDaFicha() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.execucao(slug, conta),
    queryFn: () => servicos.treinos.execucao(ctx!),
    enabled: !!ctx,
  });
}

/** Grava cada série marcada; a tela já mostra a mudança antes da resposta. */
export function useSalvarExecucao() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  const chave = chaves.aluno.execucao(slug, conta);
  return useMutation({
    mutationFn: (e: ExecucaoDaFicha) => servicos.treinos.salvarExecucao(ctx!, e),
    onMutate: async (e) => {
      await cliente.cancelQueries({ queryKey: chave });
      const antes = cliente.getQueryData<ExecucaoDaFicha | null>(chave);
      cliente.setQueryData(chave, e);
      return { antes };
    },
    onError: (_e, _v, c) => cliente.setQueryData(chave, c?.antes ?? null),
  });
}
