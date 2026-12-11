import type { Conquista, GrupoDeConquista, NivelDeConquista } from '../evolucao';

interface ItemDoCatalogo {
  id: string;
  grupo: GrupoDeConquista;
  nivel: NivelDeConquista;
  alvo: number;
  marco: string;
  unidade: string;
  rotulo: string;
}

/**
 * Catálogo padrão (PRD · Conquistas; níveis do canvas nas cores das anilhas).
 * Aulas 10/50/100/250; semanas seguidas na meta 4/8/12/26; tempo de casa 1/3/6/12 meses.
 */
export const CATALOGO_DE_CONQUISTAS: ItemDoCatalogo[] = [
  {
    id: 'aulas-10',
    grupo: 'aulas',
    nivel: 'verde',
    alvo: 10,
    marco: '10',
    unidade: 'AULAS',
    rotulo: '10 aulas',
  },
  {
    id: 'aulas-50',
    grupo: 'aulas',
    nivel: 'amarelo',
    alvo: 50,
    marco: '50',
    unidade: 'AULAS',
    rotulo: '50 aulas',
  },
  {
    id: 'aulas-100',
    grupo: 'aulas',
    nivel: 'azul',
    alvo: 100,
    marco: '100',
    unidade: 'AULAS',
    rotulo: '100 aulas',
  },
  {
    id: 'aulas-250',
    grupo: 'aulas',
    nivel: 'vermelho',
    alvo: 250,
    marco: '250',
    unidade: 'AULAS',
    rotulo: '250 aulas',
  },
  {
    id: 'semanas-4',
    grupo: 'sequencia',
    nivel: 'verde',
    alvo: 4,
    marco: '4',
    unidade: 'SEMANAS',
    rotulo: '4 semanas',
  },
  {
    id: 'semanas-8',
    grupo: 'sequencia',
    nivel: 'amarelo',
    alvo: 8,
    marco: '8',
    unidade: 'SEMANAS',
    rotulo: '8 semanas',
  },
  {
    id: 'semanas-12',
    grupo: 'sequencia',
    nivel: 'azul',
    alvo: 12,
    marco: '12',
    unidade: 'SEMANAS',
    rotulo: '12 semanas',
  },
  {
    id: 'semanas-26',
    grupo: 'sequencia',
    nivel: 'vermelho',
    alvo: 26,
    marco: '26',
    unidade: 'SEMANAS',
    rotulo: '26 semanas',
  },
  {
    id: 'casa-1',
    grupo: 'casa',
    nivel: 'verde',
    alvo: 1,
    marco: '1',
    unidade: 'MÊS',
    rotulo: '1 mês de casa',
  },
  {
    id: 'casa-3',
    grupo: 'casa',
    nivel: 'amarelo',
    alvo: 3,
    marco: '3',
    unidade: 'MESES',
    rotulo: '3 meses de casa',
  },
  {
    id: 'casa-6',
    grupo: 'casa',
    nivel: 'azul',
    alvo: 6,
    marco: '6',
    unidade: 'MESES',
    rotulo: '6 meses de casa',
  },
  {
    id: 'casa-12',
    grupo: 'casa',
    nivel: 'vermelho',
    alvo: 12,
    marco: '1',
    unidade: 'ANO',
    rotulo: '1 ano de casa',
  },
  {
    id: 'pr-1',
    grupo: 'treino',
    nivel: 'verde',
    alvo: 1,
    marco: 'PR',
    unidade: 'PRIMEIRO',
    rotulo: 'Primeiro PR',
  },
  {
    id: 'pr-10',
    grupo: 'treino',
    nivel: 'azul',
    alvo: 10,
    marco: '10',
    unidade: 'PRS',
    rotulo: '10 PRs',
  },
  {
    id: 'madrugador',
    grupo: 'rotina',
    nivel: 'amarelo',
    alvo: 10,
    marco: '10',
    unidade: 'ANTES DAS 7H',
    rotulo: 'Madrugador',
  },
  {
    id: 'evento-1',
    grupo: 'comunidade',
    nivel: 'verde',
    alvo: 1,
    marco: '1º',
    unidade: 'EVENTO',
    rotulo: 'Primeiro evento',
  },
];

export interface NumerosDoAluno {
  aulas: number;
  /** Maior sequência de semanas com a meta batida. */
  melhorSequencia: number;
  mesesDeCasa: number;
  recordes: number;
  aulasAntesDas7: number;
  eventos: number;
}

const ATUAL: Record<GrupoDeConquista, (n: NumerosDoAluno) => number> = {
  aulas: (n) => n.aulas,
  sequencia: (n) => n.melhorSequencia,
  casa: (n) => n.mesesDeCasa,
  treino: (n) => n.recordes,
  rotina: (n) => n.aulasAntesDas7,
  comunidade: (n) => n.eventos,
};

/** Todas as conquistas do catálogo, com o progresso do aluno. Desbloqueadas primeiro. */
export function avaliarConquistas(numeros: NumerosDoAluno): Conquista[] {
  return CATALOGO_DE_CONQUISTAS.map(({ alvo, ...c }) => {
    const atual = Math.max(0, Math.floor(ATUAL[c.grupo](numeros)));
    return { ...c, desbloqueada: atual >= alvo, progresso: { atual: Math.min(atual, alvo), alvo } };
  }).sort((a, b) => Number(b.desbloqueada) - Number(a.desbloqueada));
}
