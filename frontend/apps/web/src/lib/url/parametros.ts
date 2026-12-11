import { createParser } from 'nuqs';

/**
 * Parâmetros de busca em inglês (ADR 0020). O código continua com os nomes em
 * português; só a URL muda. Use `chave()` em `useQueryState`, `chavesNaUrl()`
 * em `useQueryStates` e `literalNaUrl()` no lugar de `parseAsStringLiteral`.
 */
export const CHAVES_NA_URL = {
  aba: 'tab',
  academia: 'gym',
  aluno: 'student',
  aula: 'class',
  aviso: 'notice',
  busca: 'search',
  categoria: 'category',
  codigo: 'code',
  dia: 'day',
  etapa: 'step',
  evento: 'event',
  exercicio: 'exercise',
  feito: 'done',
  ficha: 'program',
  filtro: 'filter',
  folha: 'sheet',
  modalidade: 'modality',
  novo: 'new',
  para: 'to',
  plano: 'plan',
  publico: 'audience',
  q: 'q',
  semana: 'week',
  situacao: 'status',
  tipo: 'type',
  versao: 'version',
  volta: 'next',
} as const;

export type ChaveDaUrl = keyof typeof CHAVES_NA_URL;

export const chave = <C extends ChaveDaUrl>(c: C): (typeof CHAVES_NA_URL)[C] => CHAVES_NA_URL[c];

/** `urlKeys` de `useQueryStates`: só as chaves que estão no mapa. */
export function chavesNaUrl<P extends object>(parametros: P): Partial<Record<keyof P, string>> {
  const saida: Partial<Record<keyof P, string>> = {};
  for (const k of Object.keys(parametros) as (keyof P & string)[]) {
    if (k in CHAVES_NA_URL) saida[k] = CHAVES_NA_URL[k as ChaveDaUrl];
  }
  return saida;
}

/** Valores que são palavras. Ids, datas e números passam como estão. */
export const VALORES_NA_URL: Readonly<Record<string, string>> = {
  aberta: 'open',
  ajuda: 'help',
  atencao: 'attention',
  atraso: 'overdue',
  atrasada: 'overdue',
  atrasadas: 'overdue',
  atrasados: 'overdue',
  ativas: 'active',
  aula: 'class',
  cancelou: 'canceled',
  cartao: 'card',
  codigo: 'code',
  conta: 'account',
  convite: 'invite',
  'em-dia': 'current',
  'em-risco': 'at-risk',
  encaixe: 'walk-in',
  evento: 'event',
  excecao: 'exception',
  forca: 'strength',
  geral: 'general',
  ginastica: 'gymnastics',
  hoje: 'today',
  implantacao: 'onboarding',
  iniciante: 'beginner',
  lembrete: 'reminder',
  lpo: 'weightlifting',
  manuais: 'manual',
  mes: 'month',
  minhas: 'mine',
  nova: 'new',
  novo: 'new',
  novos: 'new',
  paga: 'paid',
  pagamento: 'payment',
  pagar: 'pay',
  pronto: 'done',
  proximos: 'upcoming',
  quem: 'attendees',
  receber: 'receivable',
  risco: 'at-risk',
  todas: 'all',
  todos: 'all',
  treino: 'workout',
  vencendo: 'due-soon',
};

export const valorNaUrl = (v: string): string => VALORES_NA_URL[v] ?? v;

/** Como `parseAsStringLiteral`, mas grava a palavra em inglês na URL. */
export function literalNaUrl<const T extends readonly string[]>(valores: T) {
  return createParser<T[number]>({
    parse: (v) => valores.find((l) => valorNaUrl(l) === v) ?? null,
    serialize: (l) => valorNaUrl(l),
  });
}

/** Monta `?chave=valor` em inglês para links feitos à mão. */
export function consulta(
  parametros: Partial<Record<ChaveDaUrl, string | number | null | undefined>>,
) {
  const busca = new URLSearchParams();
  for (const [k, v] of Object.entries(parametros)) {
    if (v === null || v === undefined || v === '') continue;
    busca.set(CHAVES_NA_URL[k as ChaveDaUrl], valorNaUrl(String(v)));
  }
  const texto = busca.toString();
  return texto ? `?${texto}` : '';
}
