'use client';

import { usePathname } from 'next/navigation';
import { useAcademiaAtual } from '@/lib/academia/contexto';

/**
 * Caminho dentro da academia, igual nos dois modos de endereço (ADR 0004):
 * `/mare/schedule` (caminho) e `/schedule` (subdomínio) viram `/schedule`.
 */
export function caminhoNaAcademia(pathname: string, slug: string): string {
  const prefixo = `/${slug}`;
  if (pathname === prefixo) return '/';
  return pathname.startsWith(`${prefixo}/`) ? pathname.slice(prefixo.length) : pathname;
}

export function useCaminhoNaAcademia(): string {
  const { academia } = useAcademiaAtual();
  return caminhoNaAcademia(usePathname() ?? '/', academia.endereco.slug);
}
