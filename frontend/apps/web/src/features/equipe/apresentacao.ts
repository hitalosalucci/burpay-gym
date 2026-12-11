import type {
  Academia,
  AulaDaEquipe,
  SituacaoNoBalcao,
  StatusDoWod,
  TipoDeMarcador,
  TomDaSituacao,
} from '@burpay/contracts';
import type { ListRowProps, TomDeSituacao } from '@burpay/ui';
import { plural } from '@burpay/ui/formatos';

/** Cor da linha de contexto na lista: estado nunca só por cor, o texto diz o motivo. */
export const TOM_DO_MARCADOR: Record<TipoDeMarcador, NonNullable<ListRowProps['tom']>> = {
  saude: 'atencao',
  atraso: 'perigo',
  primeira: 'info',
  volta: 'atencao',
  aniversario: 'info',
  meta: 'sucesso',
  encaixe: 'sucesso',
  nenhum: 'neutro',
};

export const TOM_DA_SITUACAO: Record<TomDaSituacao, NonNullable<ListRowProps['tom']>> = {
  perigo: 'perigo',
  atencao: 'atencao',
  info: 'info',
  neutro: 'neutro',
};

export const TOM_NO_BALCAO: Record<SituacaoNoBalcao, NonNullable<ListRowProps['tom']>> = {
  bloqueado: 'perigo',
  termo: 'info',
  vence: 'atencao',
  'em-dia': 'neutro',
};

export const STATUS_DO_WOD: Record<StatusDoWod, { rotulo: string; tom: TomDeSituacao }> = {
  publicado: { rotulo: 'Publicado', tom: 'sucesso' },
  agendado: { rotulo: 'Agendado', tom: 'info' },
  rascunho: { rotulo: 'Rascunho', tom: 'neutro' },
  vazio: { rotulo: 'Vazio', tom: 'atencao' },
};

export function nomeDaModalidade(academia: Academia, id: string): string {
  return academia.modalidades.find((m) => m.id === id)?.nome ?? id;
}

/** "em 25 min", "em 4 h". */
export function emQuanto(inicio: string, agora: Date): string {
  const min = Math.max(1, Math.round((Date.parse(inicio) - agora.getTime()) / 60000));
  if (min < 60) return `em ${min} min`;
  return `em ${Math.round(min / 60)} h`;
}

/** Aula que já passou, para a equipe (chamada fechada, não feita ou encerrada). */
export const aulaPassou = (a: AulaDaEquipe, agora: Date) =>
  a.chamada.situacao === 'fechada' ||
  a.chamada.situacao === 'nao-feita' ||
  Date.parse(a.fim) <= agora.getTime();

/** Linha de baixo do card da aula, do jeito que o coach lê no corredor. */
export function linhaDaAula(a: AulaDaEquipe, agora: Date, modo: 'checkin' | 'chamada'): string {
  const { situacao, presentes, faltas } = a.chamada;
  if (a.cancelada) return 'Cancelada';
  if (modo === 'chamada' && situacao === 'fechada') {
    return `Chamada fechada · ${plural(presentes, 'presente', 'presentes')}${faltas ? `, ${plural(faltas, 'falta', 'faltas')}` : ''}`;
  }
  if (situacao === 'nao-feita') return `Chamada não feita · ${a.ocupadas} não confirmadas`;
  if (aulaPassou(a, agora)) return `Encerrada · ${plural(presentes, 'presente', 'presentes')}`;
  if (situacao === 'aberta') {
    return modo === 'chamada'
      ? `Agora · chamada aberta, ${presentes} de ${a.ocupadas}`
      : `Agora · ${plural(a.ocupadas, 'pessoa', 'pessoas')} na aula`;
  }
  const partes = [`Começa ${emQuanto(a.inicio, agora)}`];
  if (a.capacidade !== null && a.ocupadas >= a.capacidade) {
    partes[0] = a.naFila ? `Lotada · ${a.naFila} na fila de espera` : 'Lotada';
  }
  if (a.primeiras) partes.push(`${a.primeiras} em primeira aula`);
  if (a.extra) partes.push('aula extra');
  return partes.join(' · ');
}

/** Para onde o card leva: chamada (modo B, depois que começa) ou a lista da aula. */
export function rotaDaAula(a: AulaDaEquipe, modo: 'checkin' | 'chamada'): string {
  return modo === 'chamada' && a.chamada.situacao !== 'antes'
    ? `/professor/aulas/${a.id}/chamada`
    : `/professor/aulas/${a.id}`;
}
