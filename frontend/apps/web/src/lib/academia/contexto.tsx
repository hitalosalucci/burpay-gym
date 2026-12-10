'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Academia, Sessao } from '@burpay/contracts';

interface ContextoAcademia {
  academia: Academia;
}

interface ContextoSessao {
  /** Slug da academia, ou null na plataforma/admin. */
  academia: string | null;
  sessao: Sessao | null;
}

const Academia_ = createContext<ContextoAcademia | null>(null);
const Sessao_ = createContext<ContextoSessao>({ academia: null, sessao: null });

export function ProvedorAcademia({
  academia,
  children,
}: {
  academia: Academia;
  children: ReactNode;
}) {
  return <Academia_.Provider value={{ academia }}>{children}</Academia_.Provider>;
}

export function ProvedorSessao({
  academia,
  sessao,
  children,
}: ContextoSessao & { children: ReactNode }) {
  return <Sessao_.Provider value={{ academia, sessao }}>{children}</Sessao_.Provider>;
}

/** Academia do endereço atual. Só existe dentro de app/[academia]. */
export function useAcademiaAtual(): ContextoAcademia {
  const ctx = useContext(Academia_);
  if (!ctx) throw new Error('useAcademiaAtual fora de uma academia');
  return ctx;
}

/** Academia do endereço atual, ou null na plataforma e no admin. */
export function useAcademiaOpcional(): Academia | null {
  return useContext(Academia_)?.academia ?? null;
}

export function useSessaoInicial(): ContextoSessao {
  return useContext(Sessao_);
}
