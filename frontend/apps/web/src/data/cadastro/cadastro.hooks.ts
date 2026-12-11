'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RascunhoCadastro } from '@burpay/contracts';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

export { RASCUNHO_VAZIO } from './cadastro.service';
export type { ConviteAberto } from './cadastro.service';

export function useFormularioCadastro() {
  const { academia } = useAcademiaAtual();
  return useQuery({
    queryKey: chaves.cadastro.formulario(academia.endereco.slug),
    queryFn: () => servicos.cadastro.formulario(academia),
    staleTime: 5 * 60 * 1000,
  });
}

export function useConvite(codigo: string) {
  const { academia } = useAcademiaAtual();
  return useQuery({
    queryKey: chaves.cadastro.convite(academia.endereco.slug, codigo.toUpperCase()),
    queryFn: () => servicos.cadastro.convite(academia, codigo),
    enabled: codigo.length > 0,
  });
}

/** Rascunho do cadastro neste aparelho (retoma do mesmo passo). */
export function useRascunhoCadastro() {
  const { academia } = useAcademiaAtual();
  return useQuery({
    queryKey: chaves.cadastro.rascunho(academia.endereco.slug),
    queryFn: () => servicos.cadastro.rascunho(academia),
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useSalvarRascunho() {
  const { academia } = useAcademiaAtual();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (r: RascunhoCadastro) => servicos.cadastro.salvar(academia, r),
    onSuccess: (r) => cliente.setQueryData(chaves.cadastro.rascunho(academia.endereco.slug), r),
  });
}

export function useDescartarRascunho() {
  const { academia } = useAcademiaAtual();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: () => servicos.cadastro.descartar(academia),
    onSuccess: () =>
      cliente.removeQueries({ queryKey: chaves.cadastro.rascunho(academia.endereco.slug) }),
  });
}

/** Aplica o convite logo depois de criar a conta (a sessão nova ainda não está no cache). */
export function useAplicarConvite() {
  const { academia } = useAcademiaAtual();
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ codigo, contaId }: { codigo: string; contaId: string }) =>
      servicos.cadastro.aplicarConvite({ academia, contaId }, codigo),
    onSettled: (_d, _e, { contaId }) =>
      cliente.invalidateQueries({
        queryKey: chaves.aluno.tudo(academia.endereco.slug, contaId),
      }),
  });
}

export function useSalvarMeta() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: (meta: number) => servicos.cadastro.salvarMeta(ctx!, meta),
    onSettled: () => cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) }),
  });
}
