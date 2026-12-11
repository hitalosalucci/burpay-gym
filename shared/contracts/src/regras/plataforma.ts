import { slugReservado } from '../academia';
import type { AcademiaNaPlataforma } from '../plataforma';

/** Etapas do atraso da academia com a Burpay (quadro admin/Cobranca). Alunos nunca perdem o check-in. */
export const ETAPAS_DO_ATRASO = [
  { dias: 1, id: 'aviso', texto: 'Aviso por e-mail e no painel do dono' },
  { dias: 7, id: 'faixa', texto: 'Faixa no topo do painel do dono' },
  {
    dias: 15,
    id: 'so-leitura',
    texto: 'Painel só leitura para a equipe; app do aluno segue normal',
  },
  { dias: 30, id: 'conversa', texto: 'Conversa com o sucesso do cliente antes de qualquer pausa' },
] as const;
export type EtapaDoAtraso = (typeof ETAPAS_DO_ATRASO)[number];

/** Etapa em vigor para N dias de atraso; `null` sem atraso. */
export function etapaDoAtraso(dias: number): EtapaDoAtraso | null {
  let atual: EtapaDoAtraso | null = null;
  for (const e of ETAPAS_DO_ATRASO) if (dias >= e.dias) atual = e;
  return atual;
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Palavras que não identificam a academia ("Studio Tração" → TRACAO). */
const GENERICAS = new Set([
  'studio',
  'estudio',
  'academia',
  'box',
  'club',
  'clube',
  'crossfit',
  'gym',
  'centro',
  'de',
  'da',
  'do',
  'e',
]);

/** Endereço sugerido pelo nome: minúsculas, sem acento nem espaço ("Academia Maré" → "academiamare"). */
export function sugerirSlug(nome: string): string {
  const s = semAcento(nome)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 40);
  return slugReservado(s) ? `${s}-box` : s;
}

/** Código do box sugerido: a primeira palavra própria do nome, até 8 letras ("Usina Box" → USINA). */
export function sugerirCodigo(nome: string): string {
  const palavras = semAcento(nome)
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);
  const propria = palavras.find((p) => !GENERICAS.has(p.toLowerCase()) && p.length >= 3);
  return (propria ?? palavras.join('')).slice(0, 8);
}

/** O endereço e o código são únicos na plataforma. Devolve o que já está em uso. */
export function conflitosDeEndereco(
  novo: { slug: string; codigo: string },
  existentes: Pick<AcademiaNaPlataforma, 'slug' | 'codigo'>[],
): { slug?: string; codigo?: string } {
  const r: { slug?: string; codigo?: string } = {};
  if (slugReservado(novo.slug) || existentes.some((a) => a.slug === novo.slug.toLowerCase()))
    r.slug = 'Esse endereço já está em uso.';
  if (existentes.some((a) => a.codigo === novo.codigo.toUpperCase()))
    r.codigo = 'Esse código já está em uso.';
  return r;
}

/** Uso caindo: as 4 últimas semanas somam menos de 80% das 4 anteriores. */
export function usoCaindo(checkinsPorSemana: readonly number[]): boolean {
  if (checkinsPorSemana.length < 8) return false;
  const antes = checkinsPorSemana.slice(-8, -4).reduce((t, v) => t + v, 0);
  const depois = checkinsPorSemana.slice(-4).reduce((t, v) => t + v, 0);
  return antes > 0 && depois < antes * 0.8;
}

export type AlertaDaAcademia = 'fatura-atrasada' | 'uso-caindo' | 'sem-mercado-pago' | null;

/** O que pede atenção da equipe Burpay, do mais grave ao mais leve. */
export function alertaDaAcademia(
  a: Pick<AcademiaNaPlataforma, 'situacao' | 'diasDeAtraso' | 'checkinsPorSemana' | 'mercadoPago'>,
): AlertaDaAcademia {
  if (a.situacao === 'cancelada') return null;
  if (a.diasDeAtraso > 0) return 'fatura-atrasada';
  if (a.situacao === 'ativa' && usoCaindo(a.checkinsPorSemana)) return 'uso-caindo';
  if (a.situacao !== 'implantacao' && a.mercadoPago === 'pendente') return 'sem-mercado-pago';
  return null;
}
