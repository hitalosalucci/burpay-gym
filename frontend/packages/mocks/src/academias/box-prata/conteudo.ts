import type { Aviso, Evento, Recorde } from '@burpay/contracts';
import { rounds, tempo, wod } from '../../conteudo/wod';

export const wods = [
  wod({
    data: '2026-12-08',
    modalidadeId: 'crossfit',
    formato: 'AMRAP 15',
    esquema: '15 MIN',
    versoes: {
      rx: ['10 Power clean 60/40 kg', '15 Wall ball 9/6 kg', '20 Double under'],
      scaled: ['10 Power clean 40/30 kg', '15 Wall ball 6/4 kg', '40 Single under'],
      iniciante: ['10 Kettlebell swing 16/12 kg', '15 Air squat', '30 s de corda'],
    },
    resultado: rounds('Power clean'),
    aquecimento: '3 rounds: 200 m corrida, 10 air squats, 10 PVC pass-through',
  }),
  wod({
    data: '2026-12-09',
    modalidadeId: 'crossfit',
    formato: 'FOR TIME · CAP 10',
    esquema: '21 · 15 · 9',
    versoes: {
      rx: ['Thruster 43/30 kg', 'Barra fixa'],
      scaled: ['Thruster 30/20 kg', 'Barra fixa com elástico'],
      iniciante: ['Thruster com halteres 2 × 8 kg', 'Remada na argola'],
    },
    resultado: tempo(10, 90, 'Thruster'),
    aquecimento: '3 rounds: 250 m remo, 10 front squats com barra vazia, 5 kip swings',
    benchmark: 'Fran',
  }),
];

/** Recordes da Marina. Fran em 07:15: um tempo de 06:42 no WOD de quarta vira recorde. */
export const recordesDaMarina: Recorde[] = [
  {
    id: 'pr-mf',
    movimento: 'Fran',
    categoria: 'benchmark',
    unidade: 'tempo',
    valor: 435,
    data: '2026-10-14',
    anterior: 468,
  },
  {
    id: 'pr-mbs',
    movimento: 'Back squat',
    categoria: 'forca',
    unidade: 'kg',
    valor: 70,
    data: '2026-11-18',
    anterior: 65,
  },
];

export const listaDeAvisos: Aviso[] = [
  {
    id: 'av-bp-sabado',
    categoria: 'geral',
    titulo: 'Open box no sábado às 8h',
    resumo: 'Treino livre com a Coach Yasmin. Traga um amigo.',
    texto:
      'Sábado tem **open box às 8h**, com a Coach Yasmin no salão. Use para treinar técnica ou repor uma aula. Pode trazer um amigo.',
    publicadoEm: '2026-12-08T19:00:00-03:00',
    prioridade: 'normal',
    pedeConfirmacao: false,
    mudancas: [],
    destino: { tipo: 'agenda', id: null },
    lido: false,
    confirmadoEm: null,
  },
];

export const eventos: Omit<Evento, 'minhaInscricao'>[] = [];
