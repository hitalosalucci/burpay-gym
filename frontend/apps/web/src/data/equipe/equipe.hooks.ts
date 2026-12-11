'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BaixaManual,
  CadastroNoBalcao,
  EdicaoDeWod,
  FichaCompleta,
  ListaDaAula,
  NovaAulaExtra,
} from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

/** Academia do endereço e a conta da equipe logada (null sem sessão). */
function useEquipe() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return { ctx, slug, conta };
}

/** Depois de mudar algo da equipe, tudo da academia é refeito (listas, contagens, alunos). */
function useRefazer() {
  const cliente = useQueryClient();
  const { slug } = useEquipe();
  return () => cliente.invalidateQueries({ queryKey: chaves.equipe.tudo(slug) });
}

export function useHojeDoProfessor() {
  const { ctx, slug, conta } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.hoje(slug, conta),
    queryFn: () => servicos.equipe.hoje(ctx!),
    enabled: !!ctx,
    staleTime: 30 * 1000,
  });
}

export function useAgendaDoProfessor(desde: string) {
  const { ctx, slug, conta } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.agenda(slug, conta, desde),
    queryFn: () => servicos.equipe.agenda(ctx!, desde),
    enabled: !!ctx,
    placeholderData: keepPreviousData,
  });
}

export function useCriarExtra() {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (nova: NovaAulaExtra) => servicos.equipe.criarExtra(ctx!, nova),
    onSuccess: refazer,
  });
}

export function useListaDaAula(aulaId: string) {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.lista(slug, aulaId),
    queryFn: () => servicos.equipe.lista(ctx!, aulaId),
    enabled: !!ctx,
    staleTime: 15 * 1000,
  });
}

export function useBuscaParaEncaixe(aulaId: string, termo: string) {
  const { ctx, slug } = useEquipe();
  const t = termo.trim();
  return useQuery({
    queryKey: chaves.equipe.busca(slug, aulaId, t),
    queryFn: () => servicos.equipe.buscarParaEncaixe(ctx!, aulaId, t),
    enabled: !!ctx && t.length >= 2,
    placeholderData: keepPreviousData,
  });
}

export function useEncaixar(aulaId: string) {
  const { ctx, slug } = useEquipe();
  const cliente = useQueryClient();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (v: { contaId: string; confirmaLotacao: boolean }) =>
      servicos.equipe.encaixar(ctx!, aulaId, v.contaId, v.confirmaLotacao),
    onSuccess: (lista) => {
      cliente.setQueryData(chaves.equipe.lista(slug, aulaId), lista);
      return refazer();
    },
  });
}

/** Presença na chamada: a marca aparece na hora e volta se o servidor recusar. */
export function useMarcarPresenca(aulaId: string) {
  const { ctx, slug } = useEquipe();
  const cliente = useQueryClient();
  const chave = chaves.equipe.lista(slug, aulaId);
  const mutationKey = ['chamada', slug, aulaId];
  return useMutation({
    mutationKey,
    // Toques rápidos (marcar todos e logo desmarcar um) chegam ao servidor na ordem em que foram feitos.
    scope: { id: `chamada:${slug}:${aulaId}` },
    mutationFn: (v: { contaId: string | null; presente: boolean }) =>
      servicos.equipe.marcarPresenca(ctx!, aulaId, v.contaId, v.presente),
    onMutate: async (v) => {
      await cliente.cancelQueries({ queryKey: chave });
      const antes = cliente.getQueryData<ListaDaAula | null>(chave);
      if (antes) {
        cliente.setQueryData<ListaDaAula>(chave, {
          ...antes,
          pessoas: antes.pessoas.map((p) =>
            v.contaId === null || p.contaId === v.contaId ? { ...p, presente: v.presente } : p,
          ),
        });
      }
      return { antes };
    },
    onError: (_e, _v, c) => {
      if (c?.antes) cliente.setQueryData(chave, c.antes);
    },
    // Só a última da fila escreve a resposta; antes dela, o otimista dos toques seguintes vale.
    onSuccess: (lista) => {
      if (cliente.isMutating({ mutationKey }) <= 1) cliente.setQueryData(chave, lista);
    },
  });
}

export function useFecharChamada(aulaId: string) {
  const { ctx, slug } = useEquipe();
  const cliente = useQueryClient();
  const refazer = useRefazer();
  return useMutation({
    // Na mesma fila das marcações: fecha depois que a última presença chegou.
    scope: { id: `chamada:${slug}:${aulaId}` },
    mutationFn: () => servicos.equipe.fecharChamada(ctx!, aulaId),
    onSuccess: (lista) => {
      cliente.setQueryData(chaves.equipe.lista(slug, aulaId), lista);
      return refazer();
    },
  });
}

export function useWodsDaSemana(dia: string, modalidadeId: string) {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.wods(slug, dia, modalidadeId),
    queryFn: () => servicos.equipe.wodsDaSemana(ctx!, dia, modalidadeId),
    enabled: !!ctx && !!modalidadeId,
    placeholderData: keepPreviousData,
  });
}

export function useEdicaoDoWod(dia: string, modalidadeId: string) {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.edicao(slug, dia, modalidadeId),
    queryFn: () => servicos.equipe.edicaoDoWod(ctx!, dia, modalidadeId),
    enabled: !!ctx && !!modalidadeId,
    staleTime: Infinity,
  });
}

export function useSalvarWod() {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (e: EdicaoDeWod) => servicos.equipe.salvarWod(ctx!, e),
    onSuccess: refazer,
  });
}

export function useAlunosDaEquipe() {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.alunos(slug),
    queryFn: () => servicos.equipe.alunos(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

export function useAlunoDaEquipe(contaId: string) {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.aluno(slug, contaId),
    queryFn: () => servicos.equipe.aluno(ctx!, contaId),
    enabled: !!ctx,
  });
}

export function useSalvarNota(contaId: string) {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (nota: string) => servicos.equipe.salvarNota(ctx!, contaId, nota),
    onSuccess: refazer,
  });
}

export function useFichasDoAluno(contaId: string) {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.fichas(slug, contaId),
    queryFn: () => servicos.equipe.fichas(ctx!, contaId),
    enabled: !!ctx,
    staleTime: Infinity,
  });
}

export function useSalvarFichas(contaId: string) {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (v: { fichas: FichaCompleta[]; publicar: boolean }) =>
      servicos.equipe.salvarFichas(ctx!, contaId, v.fichas, v.publicar),
    onSuccess: refazer,
  });
}

export function useHojeDaRecepcao() {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.recepcao(slug),
    queryFn: () => servicos.equipe.recepcao(ctx!),
    enabled: !!ctx,
    staleTime: 30 * 1000,
  });
}

export function useConvidar() {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (c: CadastroNoBalcao) => servicos.equipe.convidar(ctx!, c),
    onSuccess: refazer,
  });
}

export function useCobrancasNoBalcao() {
  const { ctx, slug } = useEquipe();
  return useQuery({
    queryKey: chaves.equipe.cobrancas(slug),
    queryFn: () => servicos.equipe.cobrancas(ctx!),
    enabled: !!ctx,
  });
}

export function useDarBaixa() {
  const { ctx } = useEquipe();
  const refazer = useRefazer();
  return useMutation({
    mutationFn: (b: BaixaManual) => servicos.equipe.darBaixa(ctx!, b),
    onSuccess: refazer,
  });
}
