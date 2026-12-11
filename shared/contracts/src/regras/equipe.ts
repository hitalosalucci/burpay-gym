import type {
  Marcador,
  PessoaNaLista,
  SituacaoDaChamada,
  SituacaoNoBalcao,
  StatusDoWod,
} from '../equipe';
import { DIA, HORA, emDiaEHora, vespera } from './tempo';

/** O que se sabe de alguém da turma para escolher o marcador da linha. */
export interface SinaisDaPessoa {
  saude: string | null;
  diasDeAtraso: number;
  primeiraAula: boolean;
  /** Dias desde o último treino antes desta aula (null: nunca treinou). */
  diasSemTreinar: number | null;
  aniversarioHoje: boolean;
  metaBatida: boolean;
  encaixe: boolean;
}

/** Quantos dias sem treinar contam como "voltou depois de sumir". */
export const DIAS_PARA_VOLTA = 14;

/**
 * Uma linha por pessoa, com o que mais importa para o coach (PRD · Check-in e presença):
 * saúde vence atraso, que vence primeira aula, volta, aniversário e meta.
 */
export function marcadorDaPessoa(s: SinaisDaPessoa): Marcador {
  if (s.saude) return { tipo: 'saude', texto: s.saude };
  if (s.diasDeAtraso > 0) {
    return {
      tipo: 'atraso',
      texto: `Plano em atraso · ${s.diasDeAtraso} ${s.diasDeAtraso === 1 ? 'dia' : 'dias'}`,
    };
  }
  if (s.primeiraAula) return { tipo: 'primeira', texto: 'Primeira aula' };
  if (s.diasSemTreinar !== null && s.diasSemTreinar >= DIAS_PARA_VOLTA) {
    return { tipo: 'volta', texto: `Voltou após ${s.diasSemTreinar} dias` };
  }
  if (s.aniversarioHoje) return { tipo: 'aniversario', texto: 'Aniversário hoje' };
  if (s.metaBatida) return { tipo: 'meta', texto: 'Meta da semana batida' };
  if (s.encaixe) return { tipo: 'encaixe', texto: 'Encaixe da equipe' };
  return { tipo: 'nenhum', texto: 'Check-in pelo app' };
}

/** Marcadores que pedem atenção do coach antes da aula. */
export const pedeAtencao = (m: Marcador) =>
  m.tipo === 'saude' || m.tipo === 'atraso' || m.tipo === 'volta';

/** Prazo da chamada no modo B: X horas depois do fim da aula (padrão do PRD: 2 h). */
export function prazoDaChamada(fim: string, horas = 2): Date {
  return new Date(Date.parse(fim) + horas * HORA);
}

/** Antes da aula, aberta até o prazo, fechada pelo coach ou não feita no prazo. */
export function situacaoDaChamada(a: {
  inicio: string;
  fim: string;
  agora: Date;
  fechadaEm: string | null;
  horasDePrazo: number;
}): SituacaoDaChamada {
  if (a.fechadaEm) return 'fechada';
  const t = a.agora.getTime();
  if (t < Date.parse(a.inicio)) return 'antes';
  if (t <= prazoDaChamada(a.fim, a.horasDePrazo).getTime()) return 'aberta';
  return 'nao-feita';
}

export function resumoDaChamada(pessoas: Pick<PessoaNaLista, 'presente'>[]) {
  const presentes = pessoas.filter((p) => p.presente).length;
  return { presentes, faltas: pessoas.length - presentes };
}

/**
 * Encaixe pela equipe (PRD): passa da lotação só com confirmação; quem está bloqueado por
 * atraso precisa acertar no balcão antes.
 */
export function podeEncaixar(e: {
  capacidade: number | null;
  ocupadas: number;
  bloqueado: boolean;
  jaNaAula: boolean;
  confirmaLotacao: boolean;
}): { ok: boolean; motivo: 'ja-na-aula' | 'bloqueado' | 'lotada' | null } {
  if (e.jaNaAula) return { ok: false, motivo: 'ja-na-aula' };
  if (e.bloqueado) return { ok: false, motivo: 'bloqueado' };
  if (e.capacidade !== null && e.ocupadas >= e.capacidade && !e.confirmaLotacao) {
    return { ok: false, motivo: 'lotada' };
  }
  return { ok: true, motivo: null };
}

/** Dias sem presença que deixam o aluno "em risco" (PRD · Painel). */
export const DIAS_DE_RISCO = 10;

/**
 * Grupos da lista de alunos: "em risco" quando está sem presença há 10 dias ou mais, ou quando
 * a última semana ficou 50% abaixo da média das últimas 4; "novos" no primeiro mês.
 */
export function gruposDoAluno(a: {
  semanas: number[];
  diasSemTreinar: number | null;
  diasDeCasa: number;
  treinaHoje: boolean;
}): ('hoje' | 'risco' | 'novos')[] {
  const grupos: ('hoje' | 'risco' | 'novos')[] = [];
  if (a.treinaHoje) grupos.push('hoje');
  const media = a.semanas.reduce((t, n) => t + n, 0) / Math.max(1, a.semanas.length);
  const ultima = a.semanas[a.semanas.length - 1] ?? 0;
  const caiu = media >= 1 && ultima <= media / 2;
  const sumiu = a.diasSemTreinar !== null && a.diasSemTreinar >= DIAS_DE_RISCO;
  if (a.diasDeCasa > 30 && (sumiu || caiu)) grupos.push('risco');
  if (a.diasDeCasa <= 30) grupos.push('novos');
  return grupos;
}

/** Situação de quem chega, como o balcão precisa ver primeiro. */
export function situacaoNoBalcao(a: {
  diasDeAtraso: number;
  bloqueioAtrasoDias: number;
  termoPendente: boolean;
  venceEmDias: number | null;
}): SituacaoNoBalcao {
  if (a.diasDeAtraso >= a.bloqueioAtrasoDias) return 'bloqueado';
  if (a.termoPendente) return 'termo';
  if (a.diasDeAtraso > 0 || (a.venceEmDias !== null && a.venceEmDias <= 3)) return 'vence';
  return 'em-dia';
}

/** O aluno vê o WOD a partir da véspera, no horário da academia (padrão 20:00). */
export function publicacaoDoWod(dia: string, hora = '20:00'): Date {
  return emDiaEHora(vespera(dia), hora);
}

export function statusDoWod(w: {
  existe: boolean;
  publicar: boolean;
  publicaEm: Date;
  agora: Date;
}): StatusDoWod {
  if (!w.existe) return 'vazio';
  if (!w.publicar) return 'rascunho';
  return w.agora.getTime() >= w.publicaEm.getTime() ? 'publicado' : 'agendado';
}

/** Dias inteiros entre duas datas (para "sumiu há N dias"). */
export const diasEntre = (de: Date | string, ate: Date | string) =>
  Math.floor((new Date(ate).getTime() - new Date(de).getTime()) / DIA);
