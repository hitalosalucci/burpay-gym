'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pode, type ContaNova, type Perfil, type Permissao } from '@burpay/contracts';
import { chaves } from '../chaves';
import { servicos } from '../servicos';
import { useSessaoInicial } from '@/lib/academia/contexto';

/** Sessão atual. Começa com a sessão que o servidor já leu do cookie. */
export function useSessao() {
  const { academia, sessao } = useSessaoInicial();
  return useQuery({
    queryKey: chaves.sessao.atual(academia),
    queryFn: () => servicos.sessao.atual(academia),
    initialData: sessao,
    staleTime: 60 * 1000,
  });
}

/** A sessão atual tem a permissão? (ADR 0014: nunca compare o nome do perfil.) */
export function usePode(permissao: Permissao): boolean {
  const { data } = useSessao();
  return pode(data, permissao);
}

export function usePedirCodigo() {
  const { academia } = useSessaoInicial();
  return useMutation({
    mutationFn: (celular: string) => servicos.sessao.entrar(academia, celular),
  });
}

export function useConfirmarCodigo() {
  const { academia } = useSessaoInicial();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ celular, codigo }: { celular: string; codigo: string }) =>
      servicos.sessao.confirmarCodigo(academia, celular, codigo),
    onSuccess: (sessao) => cliente.setQueryData(chaves.sessao.atual(academia), sessao),
  });
}

export function useCriarConta() {
  const { academia } = useSessaoInicial();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ conta, codigo }: { conta: ContaNova; codigo: string }) =>
      servicos.sessao.criarConta(academia ?? '', conta, codigo),
    onSuccess: (sessao) => cliente.setQueryData(chaves.sessao.atual(academia), sessao),
  });
}

export function useTrocarPerfil() {
  const { academia } = useSessaoInicial();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (perfil: Perfil) => servicos.sessao.trocarPerfil(academia, perfil),
    onSuccess: (sessao) => cliente.setQueryData(chaves.sessao.atual(academia), sessao),
  });
}

export function useSair() {
  const { academia } = useSessaoInicial();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: () => servicos.sessao.sair(academia),
    onSuccess: () => cliente.clear(),
  });
}

export function useConcluirBoasVindas() {
  const { academia } = useSessaoInicial();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (apelido: string) => servicos.sessao.concluirBoasVindas(academia ?? '', apelido),
    onSuccess: (sessao) => cliente.setQueryData(chaves.sessao.atual(academia), sessao),
  });
}
