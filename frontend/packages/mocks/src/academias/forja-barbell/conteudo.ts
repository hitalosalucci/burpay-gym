import type { Aviso, Evento } from '@burpay/contracts';
import { carga, rounds, wod } from '../../conteudo/wod';

export const wods = [
  wod({
    data: '2026-12-08',
    modalidadeId: 'barbell',
    formato: 'FORÇA',
    esquema: '5 × 5',
    versoes: {
      rx: ['Back squat a 75%', 'Pausa de 2 min'],
      scaled: ['Back squat a 65%', 'Pausa de 2 min'],
      iniciante: ['Goblet squat 5 × 8', 'Pausa de 90 s'],
    },
    resultado: carga('Back squat'),
    aquecimento: 'Mobilidade de tornozelo e 3 séries leves de back squat',
  }),
  wod({
    data: '2026-12-09',
    modalidadeId: 'barbell',
    formato: 'FORÇA · 40 MIN',
    esquema: '5 × 3',
    versoes: {
      rx: ['Power snatch a 80%', 'Puxada alta'],
      scaled: ['Power snatch a 65%', 'Puxada alta'],
      iniciante: ['Hang power snatch com PVC', 'Puxada alta leve'],
    },
    resultado: carga('Power snatch'),
    aquecimento: 'Burgener com PVC e 2 séries de snatch balance',
  }),
  wod({
    data: '2026-12-09',
    modalidadeId: 'crossfit',
    formato: 'AMRAP 14',
    esquema: '14 MIN',
    versoes: {
      rx: ['Deadlift 100/70 kg', 'Burpee', 'Double under'],
      scaled: ['Deadlift 70/50 kg', 'Burpee', 'Single under'],
      iniciante: ['Kettlebell deadlift 24/16 kg', 'Burpee sem salto', 'Pular corda 30 s'],
    },
    resultado: rounds('Deadlift'),
    aquecimento: '3 rounds: 10 deadlifts com barra vazia, 10 burpees, 30 s de corda',
  }),
];

export const listaDeAvisos: Aviso[] = [
  {
    id: 'av-feriados',
    categoria: 'geral',
    titulo: 'Box fechado no Natal e no Ano-novo',
    resumo: 'Dias 25/12 e 01/01 sem aula. Nos outros dias, grade normal.',
    texto:
      'Nos dias **25/12 e 01/01** o box fica fechado. Nos outros dias a grade é a de sempre. Boas festas!',
    publicadoEm: '2026-12-08T18:00:00-03:00',
    prioridade: 'normal',
    pedeConfirmacao: false,
    mudancas: [],
    destino: { tipo: 'agenda', id: null },
    lido: false,
    confirmadoEm: null,
  },
];

export const eventos: Omit<Evento, 'minhaInscricao'>[] = [];
