'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ModoEndereco, NovaAcademia } from '@burpay/contracts';
import { chaves } from '../chaves';
import { servicos } from '../servicos';
import { useSessao } from '../sessao/sessao.hooks';

/** Sessão da equipe da plataforma (null sem sessão). */
function useCtx() {
  return useSessao().data ?? null;
}

function useRefazer() {
  const cliente = useQueryClient();
  return () => cliente.invalidateQueries({ queryKey: chaves.plataforma.tudo });
}

export function useAcademiasDaPlataforma() {
  const ctx = useCtx();
  return useQuery({
    queryKey: chaves.plataforma.academias,
    queryFn: () => servicos.plataforma.academias(ctx!),
    enabled: !!ctx,
    staleTime: 30 * 1000,
  });
}

export function useCobrancaDaPlataforma() {
  const ctx = useCtx();
  return useQuery({
    queryKey: chaves.plataforma.cobranca,
    queryFn: () => servicos.plataforma.cobranca(ctx!),
    enabled: !!ctx,
    staleTime: 30 * 1000,
  });
}

export function useSaudeDaPlataforma() {
  const ctx = useCtx();
  return useQuery({
    queryKey: chaves.plataforma.saude,
    queryFn: () => servicos.plataforma.saude(ctx!),
    enabled: !!ctx,
    staleTime: 15 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useCriarAcademia() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (nova: NovaAcademia) => servicos.plataforma.criarAcademia(ctx!, nova),
    onSuccess: refazer,
  });
}

export function useMudarSituacao() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (v: { academiaId: string; situacao: 'ativa' | 'suspensa' }) =>
      servicos.plataforma.mudarSituacao(ctx!, v.academiaId, v.situacao),
    onSuccess: refazer,
  });
}

export function useMudarEndereco() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (v: { academiaId: string; modo: ModoEndereco }) =>
      servicos.plataforma.mudarEndereco(ctx!, v.academiaId, v.modo),
    onSuccess: refazer,
  });
}

export function useCobrarFatura() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (faturaId: string) => servicos.plataforma.cobrar(ctx!, faturaId),
    onSuccess: refazer,
  });
}

export function usePedirAcesso() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (chamadoId: string) => servicos.plataforma.pedirAcesso(ctx!, chamadoId),
    onSuccess: refazer,
  });
}

export function useResponderChamado() {
  const ctx = useCtx();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (chamadoId: string) => servicos.plataforma.responder(ctx!, chamadoId),
    onSuccess: refazer,
  });
}
