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
  /** Tudo do aluno logado numa academia: invalidar `aluno.tudo` refaz agenda, semana e plano. */
  aluno: {
    tudo: (slug: string, contaId: string) => ['aluno', slug, contaId] as const,
    dias: (slug: string, contaId: string, desde: string, quantidade: number) =>
      ['aluno', slug, contaId, 'agenda', 'dias', desde, quantidade] as const,
    agenda: (slug: string, contaId: string) => ['aluno', slug, contaId, 'agenda'] as const,
    aula: (slug: string, contaId: string, aulaId: string) =>
      ['aluno', slug, contaId, 'agenda', 'aula', aulaId] as const,
    mes: (slug: string, contaId: string, ano: number, mes: number) =>
      ['aluno', slug, contaId, 'agenda', 'mes', ano, mes] as const,
    semana: (slug: string, contaId: string) => ['aluno', slug, contaId, 'semana'] as const,
    meuPlano: (slug: string, contaId: string) => ['aluno', slug, contaId, 'plano'] as const,
    pagamento: (slug: string, contaId: string, id: string) =>
      ['aluno', slug, contaId, 'pagamento', id] as const,
    treinoDoDia: (slug: string, contaId: string) => ['aluno', slug, contaId, 'treino'] as const,
    ficha: (slug: string, contaId: string) => ['aluno', slug, contaId, 'ficha'] as const,
    /** Prefixo de tudo de avisos (resumo, central e cada aviso). */
    todosOsAvisos: (slug: string, contaId: string) => ['aluno', slug, contaId, 'avisos'] as const,
    avisos: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'avisos', 'resumo'] as const,
    listaDeAvisos: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'avisos', 'lista'] as const,
    aviso: (slug: string, contaId: string, id: string) =>
      ['aluno', slug, contaId, 'avisos', 'item', id] as const,
    treinoDeHoje: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'treino', 'hoje'] as const,
    resultados: (slug: string, contaId: string, aulaId: string) =>
      ['aluno', slug, contaId, 'treino', 'resultado', aulaId] as const,
    recordes: (slug: string, contaId: string) => ['aluno', slug, contaId, 'recordes'] as const,
    fichaCompleta: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'ficha', 'completa'] as const,
    execucao: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'ficha', 'execucao'] as const,
    evolucao: (slug: string, contaId: string) => ['aluno', slug, contaId, 'evolucao'] as const,
    eventos: (slug: string, contaId: string) => ['aluno', slug, contaId, 'eventos'] as const,
    evento: (slug: string, contaId: string, id: string) =>
      ['aluno', slug, contaId, 'eventos', id] as const,
    historico: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'plano', 'historico'] as const,
    preferencias: (slug: string, contaId: string) =>
      ['aluno', slug, contaId, 'preferencias'] as const,
    dados: (slug: string, contaId: string) => ['aluno', slug, contaId, 'dados'] as const,
  },
  planos: { vitrine: (slug: string) => ['planos', slug] as const },
  cadastro: {
    formulario: (slug: string) => ['cadastro', slug, 'formulario'] as const,
    rascunho: (slug: string) => ['cadastro', slug, 'rascunho'] as const,
    convite: (slug: string, codigo: string) => ['cadastro', slug, 'convite', codigo] as const,
  },
  /** Chaves de mutação que sobrevivem a recarregar a página (pausadas sem internet). */
  mutacoes: { checkin: ['mutacao', 'checkin'] as const },
};
