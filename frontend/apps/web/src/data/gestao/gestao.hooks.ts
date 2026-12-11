'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type {
  ConviteDeEquipe,
  EdicaoDaAula,
  EdicaoDePlano,
  FormularioCadastro,
  Liberacoes,
  Marca,
  NovaAulaNaGrade,
  NovaExcecao,
  NovaUnidade,
  NovoAviso,
  NovoEvento,
  RegrasAgenda,
  RegrasDaRede,
} from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

/** Academia do endereço e a conta do dono logada (null sem sessão). */
function useGestao() {
  const ctx = useContextoDoAluno();
  const [slug] = chaveDoAluno(ctx);
  return { ctx, slug };
}

/**
 * O que o painel muda aparece no app de todo mundo (agenda, planos, avisos): depois de salvar,
 * todas as consultas da academia são refeitas.
 */
function useRefazerTudo() {
  const cliente = useQueryClient();
  return () => cliente.invalidateQueries();
}

/**
 * Marca, regras, permissões e dias fechados vêm com a academia, que o servidor monta:
 * depois de salvar, a página é renderizada de novo e as consultas são refeitas com a academia
 * nova (AcademiaViva).
 */
function useRefazerAcademia() {
  const router = useRouter();
  return () => router.refresh();
}

/* ------------------------------------------------------------------ leitura */

export function usePainelDoDono() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.painel(slug),
    queryFn: () => servicos.gestao.painel(ctx!),
    enabled: !!ctx,
    staleTime: 30 * 1000,
  });
}

export function useAlunosDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.alunos(slug),
    queryFn: () => servicos.gestao.alunos(ctx!),
    enabled: !!ctx,
  });
}

export function useFinanceiro() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.financeiro(slug),
    queryFn: () => servicos.gestao.financeiro(ctx!),
    enabled: !!ctx,
  });
}

export function usePlanosDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.planos(slug),
    queryFn: () => servicos.gestao.planos(ctx!),
    enabled: !!ctx,
  });
}

export function useGradeDaSemana(segunda: string) {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.grade(slug, segunda),
    queryFn: () => servicos.gestao.grade(ctx!, segunda),
    enabled: !!ctx,
    placeholderData: keepPreviousData,
  });
}

export function useEventosDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.eventos(slug),
    queryFn: () => servicos.gestao.eventos(ctx!),
    enabled: !!ctx,
  });
}

export function useAvisosDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.avisos(slug),
    queryFn: () => servicos.gestao.avisos(ctx!),
    enabled: !!ctx,
  });
}

export function usePublicosDoAviso() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.publicos(slug),
    queryFn: () => servicos.gestao.publicos(ctx!),
    enabled: !!ctx,
  });
}

export function useEquipeDaAcademia() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.equipe(slug),
    queryFn: () => servicos.gestao.equipe(ctx!),
    enabled: !!ctx,
  });
}

export function useFormularioDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.formulario(slug),
    queryFn: () => servicos.gestao.formulario(ctx!),
    enabled: !!ctx,
  });
}

export function useRede() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.rede(slug),
    queryFn: () => servicos.gestao.rede(ctx!),
    enabled: !!ctx,
  });
}

export function useHistoricoDaGestao() {
  const { ctx, slug } = useGestao();
  return useQuery({
    queryKey: chaves.gestao.historico(slug),
    queryFn: () => servicos.gestao.historico(ctx!),
    enabled: !!ctx,
  });
}

/* ------------------------------------------------------------------ escrita */

export function useReenviarPix() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (contaIds: string[] | null) => servicos.gestao.reenviarPix(ctx!, contaIds),
    onSuccess: refazer,
  });
}

export function useSalvarPlano() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (plano: EdicaoDePlano) => servicos.gestao.salvarPlano(ctx!, plano),
    onSuccess: refazer,
  });
}

export function useEditarAulaDaGrade() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (edicao: EdicaoDaAula) => servicos.gestao.editarAula(ctx!, edicao),
    onSuccess: refazer,
  });
}

export function useNovaAulaNaGrade() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (aula: NovaAulaNaGrade) => servicos.gestao.novaAula(ctx!, aula),
    onSuccess: refazer,
  });
}

export function useNovaExcecao() {
  const { ctx } = useGestao();
  const refazer = useRefazerAcademia();
  return useMutation({
    mutationFn: (excecao: NovaExcecao) => servicos.gestao.novaExcecao(ctx!, excecao),
    onSuccess: refazer,
  });
}

export function useRemoverExcecao() {
  const { ctx } = useGestao();
  const refazer = useRefazerAcademia();
  return useMutation({
    mutationFn: (id: string) => servicos.gestao.removerExcecao(ctx!, id),
    onSuccess: refazer,
  });
}

export function useCriarEvento() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (evento: NovoEvento) => servicos.gestao.criarEvento(ctx!, evento),
    onSuccess: refazer,
  });
}

export function usePublicarAviso() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (aviso: NovoAviso) => servicos.gestao.publicarAviso(ctx!, aviso),
    onSuccess: refazer,
  });
}

export function useLembrarAviso() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (id: string) => servicos.gestao.lembrarAviso(ctx!, id),
    onSuccess: refazer,
  });
}

export function useSalvarLiberacoes() {
  const { ctx } = useGestao();
  const refazer = useRefazerAcademia();
  return useMutation({
    mutationFn: (liberacoes: Liberacoes) => servicos.gestao.salvarLiberacoes(ctx!, liberacoes),
    onSuccess: refazer,
  });
}

export function useConvidarParaEquipe() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (convite: ConviteDeEquipe) => servicos.gestao.convidarParaEquipe(ctx!, convite),
    onSuccess: refazer,
  });
}

export function useSalvarRegras() {
  const { ctx } = useGestao();
  const refazer = useRefazerAcademia();
  return useMutation({
    mutationFn: (regras: RegrasAgenda) => servicos.gestao.salvarRegras(ctx!, regras),
    onSuccess: refazer,
  });
}

export function useSalvarMarca() {
  const { ctx } = useGestao();
  const refazer = useRefazerAcademia();
  return useMutation({
    mutationFn: (marca: Marca) => servicos.gestao.salvarMarca(ctx!, marca),
    onSuccess: refazer,
  });
}

export function useEnviarLogo() {
  const { ctx } = useGestao();
  return useMutation({
    mutationFn: (arquivo: Blob) => servicos.gestao.enviarLogo(ctx!, arquivo),
  });
}

export function useSalvarFormulario() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (formulario: FormularioCadastro) =>
      servicos.gestao.salvarFormulario(ctx!, formulario),
    onSuccess: refazer,
  });
}

export function useSalvarRegrasDaRede() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (regras: RegrasDaRede) => servicos.gestao.salvarRegrasDaRede(ctx!, regras),
    onSuccess: refazer,
  });
}

export function useNovaUnidade() {
  const { ctx } = useGestao();
  const refazer = useRefazerTudo();
  return useMutation({
    mutationFn: (unidade: NovaUnidade) => servicos.gestao.novaUnidade(ctx!, unidade),
    onSuccess: refazer,
  });
}
