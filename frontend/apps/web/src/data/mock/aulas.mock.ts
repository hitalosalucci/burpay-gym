import type { Academia, Aula } from '@burpay/contracts';
import { emDiaEHora, MINUTO } from '@burpay/contracts/regras';
import {
  aulaBasePorId,
  aulasBaseDoDia,
  diaDaSemana,
  fechamentoDoDia,
  fixturesPorAcademia,
  idDaAula,
  lerIdDaAula,
  pessoas,
} from '@burpay/mocks';
import { gradeDa, lerGestao } from './gestao.mock';
import { gravarStore, lerStore } from './infra.mock';

/** Aula extra criada pela equipe, gravada por academia (`equipe:extras`). */
export interface AulaExtraGravada {
  id: string;
  dia: string;
  hora: string;
  duracaoMin: number;
  modalidadeId: string;
  capacidade: number;
  coachId: string;
  avisar: boolean;
  criadaEm: string;
}

const CHAVE = 'equipe:extras';

export function lerExtras(academia: Academia): AulaExtraGravada[] {
  return lerStore<AulaExtraGravada[]>(academia.endereco.slug, CHAVE, () => []);
}

export function gravarExtra(academia: Academia, extra: AulaExtraGravada): void {
  gravarStore(academia.endereco.slug, CHAVE, [
    ...lerExtras(academia).filter((e) => e.id !== extra.id),
    extra,
  ]);
}

function fixtures(academia: Academia) {
  const fx = fixturesPorAcademia[academia.id];
  if (!fx) throw new Error(`Sem fixtures para ${academia.id}`);
  return fx;
}

/** Coach da aula extra: o da grade, ou a pessoa da equipe que criou. */
function coachDe(academia: Academia, coachId: string): Aula['coach'] {
  const fx = fixtures(academia);
  const daGrade = fx.coaches.find((c) => c.id === coachId);
  if (daGrade) return daGrade;
  const p = pessoas.find((x) => x.id === coachId);
  const nome = p?.nome ?? 'Equipe';
  return { id: coachId, nome, apelido: nome.split(' ')[0]! };
}

function aulaDaExtra(academia: Academia, e: AulaExtraGravada): Aula {
  const inicio = emDiaEHora(e.dia, e.hora);
  return {
    id: e.id,
    academiaId: academia.id,
    modalidadeId: e.modalidadeId,
    inicio: inicio.toISOString(),
    fim: new Date(inicio.getTime() + e.duracaoMin * MINUTO).toISOString(),
    sala: fixtures(academia).grade[0]?.sala ?? 'Sala principal',
    coach: coachDe(academia, e.coachId),
    capacidade: e.capacidade,
    ocupadas: 0,
    naFila: 0,
    cancelada: false,
  };
}

/** Fixtures com a grade que o dono montou (aulas novas na grade fixa). */
const comGrade = (academia: Academia) => ({ ...fixtures(academia), grade: gradeDa(academia) });

/** Mudanças do dono na grade: aula cancelada numa data some; coach e vagas novos valem. */
function ajustada(academia: Academia, aula: Aula): Aula | null {
  const lido = lerIdDaAula(aula.id);
  if (!lido) return aula;
  const g = lerGestao(academia).grade;
  if (g.canceladas.some((c) => c.data === lido.dia && c.horas.includes(lido.hora))) return null;
  const alt = g.alteradas[`${diaDaSemana(lido.dia)} ${lido.hora}`];
  if (!alt) return aula;
  return {
    ...aula,
    coach: alt.coachId ? coachDe(academia, alt.coachId) : aula.coach,
    capacidade: alt.capacidade,
    ocupadas: Math.min(aula.ocupadas, alt.capacidade),
    naFila: aula.ocupadas >= alt.capacidade ? aula.naFila : 0,
  };
}

/** Aulas do dia: grade semanal (com as mudanças do dono) mais as extras que a equipe criou. */
export function aulasDoDia(academia: Academia, dia: string): Aula[] {
  const base = aulasBaseDoDia(academia, comGrade(academia), dia)
    .map((a) => ajustada(academia, a))
    .filter((a): a is Aula => a !== null);
  if (fechamentoDoDia(academia, dia)) return base;
  const extras = lerExtras(academia)
    .filter((e) => e.dia === dia)
    .map((e) => aulaDaExtra(academia, e));
  return [...base, ...extras].sort((a, b) => a.inicio.localeCompare(b.inicio));
}

/** Aula pelo id (grade ou extra); null se não existir. */
export function aulaPorId(academia: Academia, id: string): Aula | null {
  const base = aulaBasePorId(academia, comGrade(academia), id);
  if (base) return ajustada(academia, base);
  const extra = lerExtras(academia).find((e) => e.id === id);
  return extra ? aulaDaExtra(academia, extra) : null;
}

export const ehExtra = (academia: Academia, id: string) =>
  lerExtras(academia).some((e) => e.id === id);

/** Id da aula extra no mesmo formato da grade (para o aluno não ver diferença). */
export const idDaExtra = (academia: Academia, dia: string, hora: string) =>
  idDaAula(fixtures(academia).prefixo, dia, hora);

export { lerIdDaAula };
