'use client';

import { useAcademiaAtual } from '@/lib/academia/contexto';
import type { ContextoDoAluno } from './mock/aluno.mock';
import { useSessao } from './sessao/sessao.hooks';

/** Academia do endereço e conta logada; null sem sessão. */
export function useContextoDoAluno(): ContextoDoAluno | null {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  if (!sessao || sessao.academiaId !== academia.id) return null;
  return { academia, contaId: sessao.contaId };
}

/** Partes da chave: slug e conta (vazias sem sessão, com a consulta desligada). */
export function chaveDoAluno(ctx: ContextoDoAluno | null): [string, string] {
  return [ctx?.academia.endereco.slug ?? '', ctx?.contaId ?? ''];
}
