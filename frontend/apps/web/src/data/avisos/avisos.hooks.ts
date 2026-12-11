'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chaveDoAluno, useContextoDoAluno } from '../aluno';
import { chaves } from '../chaves';
import { servicos } from '../servicos';

/** Avisos não lidos e o destaque do início. */
export function useResumoDeAvisos() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.avisos(slug, conta),
    queryFn: () => servicos.avisos.resumo(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

/** Central de avisos. */
export function useAvisos() {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.listaDeAvisos(slug, conta),
    queryFn: () => servicos.avisos.listar(ctx!),
    enabled: !!ctx,
    staleTime: 60 * 1000,
  });
}

export function useAviso(id: string) {
  const ctx = useContextoDoAluno();
  const [slug, conta] = chaveDoAluno(ctx);
  return useQuery({
    queryKey: chaves.aluno.aviso(slug, conta, id),
    queryFn: () => servicos.avisos.aviso(ctx!, id),
    enabled: !!ctx,
  });
}

/** Aviso que pede "Li e entendi" e ainda não foi confirmado: abre em modal no início. */
export function useAvisoObrigatorio() {
  const q = useAvisos();
  return q.data?.find((a) => a.pedeConfirmacao && !a.confirmadoEm) ?? null;
}

function useMudarAvisos<T>(fazer: (id: T) => Promise<unknown>) {
  const ctx = useContextoDoAluno();
  const cliente = useQueryClient();
  const [slug, conta] = chaveDoAluno(ctx);
  return useMutation({
    mutationFn: fazer,
    onSettled: () =>
      cliente.invalidateQueries({ queryKey: chaves.aluno.todosOsAvisos(slug, conta) }),
  });
}

export function useMarcarLido() {
  const ctx = useContextoDoAluno();
  return useMudarAvisos((id: string) => servicos.avisos.marcarLido(ctx!, id));
}

export function useMarcarTodosLidos() {
  const ctx = useContextoDoAluno();
  return useMudarAvisos(() => servicos.avisos.marcarTodosLidos(ctx!));
}

export function useConfirmarLeitura() {
  const ctx = useContextoDoAluno();
  return useMudarAvisos((id: string) => servicos.avisos.confirmarLeitura(ctx!, id));
}
