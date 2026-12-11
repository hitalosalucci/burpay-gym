'use client';

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import type { AulaParaAluno, PedidoCheckin } from '@burpay/contracts';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';
import type { ContextoDoAluno } from './agenda.service';

const UM_MIN = 60 * 1000;

interface VariaveisCheckin {
  ctx: ContextoDoAluno;
  pedido: PedidoCheckin;
}

/**
 * Registra a função das mutações que podem ficar pausadas sem internet. Depois de recarregar,
 * o TanStack restaura a mutação do IndexedDB e só consegue reenviar com esta função.
 */
export function registrarMutacoesPersistentes(cliente: QueryClient) {
  cliente.setMutationDefaults(chaves.mutacoes.checkin, {
    mutationFn: ({ ctx, pedido }: VariaveisCheckin) => servicos.agenda.fazerCheckin(ctx, pedido),
    onSettled: (_d, _e, { ctx }) =>
      cliente.invalidateQueries({
        queryKey: chaves.aluno.tudo(ctx.academia.endereco.slug, ctx.contaId),
      }),
  });
}

/** Dias da agenda a partir de `desde` (YYYY-MM-DD). */
export function useDiasDaAgenda(desde: string, quantidade: number) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.dias(slug, conta, desde, quantidade),
    queryFn: () => servicos.agenda.dias(ctx!, desde, quantidade),
    enabled: !!ctx,
    staleTime: UM_MIN,
    refetchInterval: UM_MIN,
  });
}

export function useAula(aulaId: string | null) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.aula(slug, conta, aulaId ?? ''),
    queryFn: () => servicos.agenda.aula(ctx!, aulaId!),
    enabled: !!ctx && !!aulaId,
    staleTime: UM_MIN,
  });
}

export function useMesDaAgenda(ano: number, mes: number, ligado = true) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.mes(slug, conta, ano, mes),
    queryFn: () => servicos.agenda.mes(ctx!, ano, mes),
    enabled: !!ctx && ligado,
    staleTime: 5 * UM_MIN,
  });
}

/** Semana do aluno: dias, meta e sequência (chama). */
export function useSemana() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.semana(slug, conta),
    queryFn: () => servicos.agenda.semana(ctx!),
    enabled: !!ctx,
    staleTime: UM_MIN,
  });
}

function useInvalidarAluno() {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return () => cliente.invalidateQueries({ queryKey: chaves.aluno.tudo(slug, conta) });
}

function idempotencia(aulaId: string): string {
  const aleatorio =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${aulaId}:${aleatorio}`;
}

/** Check-in. Sem internet, fica na fila e é enviado quando a conexão voltar. */
export function useFazerCheckin() {
  const ctx = useContextoDoAluno();
  const m = useMutation<AulaParaAluno, Error, VariaveisCheckin>({
    mutationKey: chaves.mutacoes.checkin,
  });
  return {
    ...m,
    fazer: (aulaId: string) => {
      if (!ctx) return Promise.reject(new Error('sem sessão'));
      return m.mutateAsync({ ctx, pedido: { aulaId, idempotencia: idempotencia(aulaId) } });
    },
  };
}

/** Aulas com check-in esperando a conexão voltar. */
export function useCheckinsPendentes(): string[] {
  return useMutationState({
    filters: { mutationKey: chaves.mutacoes.checkin, status: 'pending' },
    select: (m) => (m.state.variables as VariaveisCheckin | undefined)?.pedido.aulaId ?? '',
  }).filter(Boolean);
}

export function useCancelarCheckin() {
  const ctx = useContextoDoAluno();
  const invalidar = useInvalidarAluno();
  return useMutation({
    mutationFn: (aulaId: string) => servicos.agenda.cancelarCheckin(ctx!, aulaId),
    onSettled: invalidar,
  });
}

export function useEntrarNaFila() {
  const ctx = useContextoDoAluno();
  const invalidar = useInvalidarAluno();
  return useMutation({
    mutationFn: (aulaId: string) => servicos.agenda.entrarNaFila(ctx!, aulaId),
    onSettled: invalidar,
  });
}

export function useSairDaFila() {
  const ctx = useContextoDoAluno();
  const invalidar = useInvalidarAluno();
  return useMutation({
    mutationFn: (aulaId: string) => servicos.agenda.sairDaFila(ctx!, aulaId),
    onSettled: invalidar,
  });
}

export function useAvisarAoAbrir() {
  const ctx = useContextoDoAluno();
  const invalidar = useInvalidarAluno();
  return useMutation({
    mutationFn: ({ aulaId, ligado }: { aulaId: string; ligado: boolean }) =>
      servicos.agenda.avisarAoAbrir(ctx!, aulaId, ligado),
    onSettled: invalidar,
  });
}

export function useConfirmarPresenca() {
  const ctx = useContextoDoAluno();
  const invalidar = useInvalidarAluno();
  return useMutation({
    mutationFn: ({ aulaId, vou }: { aulaId: string; vou: boolean }) =>
      servicos.agenda.confirmarPresenca(ctx!, aulaId, vou),
    onSettled: invalidar,
  });
}
