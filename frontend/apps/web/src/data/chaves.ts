/** Fábrica única de chaves do TanStack Query (ADR 0013). */
export const chaves = {
  academias: {
    todas: ['academias'] as const,
    porSlug: (slug: string) => ['academias', slug] as const,
    busca: (termo: string) => ['academias', 'busca', termo] as const,
  },
  sessao: {
    atual: (academia: string | null) => ['sessao', academia ?? 'plataforma'] as const,
  },
};
