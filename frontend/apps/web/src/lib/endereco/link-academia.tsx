'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { rotaDaAcademia } from './endereco';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
  /** Rota interna da academia, ex.: "/schedule?day=2026-12-10". */
  href: string;
};

/** Link interno da academia: gera /schedule (subdomínio) ou /mare/agenda (caminho). ADR 0004. */
export function LinkAcademia({ href, ...props }: Props) {
  const { academia } = useAcademiaAtual();
  return <Link href={rotaDaAcademia(academia.endereco, href)} {...props} />;
}

/** Hook para montar rotas da academia atual (router.push, redirecionamentos no cliente). */
export function useRotaDaAcademia() {
  const { academia } = useAcademiaAtual();
  return (caminho: string) => rotaDaAcademia(academia.endereco, caminho);
}
