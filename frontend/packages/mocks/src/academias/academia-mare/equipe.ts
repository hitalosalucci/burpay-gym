import type { DadosDaEquipe } from '../../agenda/tipos';
import { fichaCompleta } from './conteudo';

export const equipe: DadosDaEquipe = {
  pessoas: {
    'tm-camila': {
      idade: 52,
      saude: 'Pressão alta: sem apneia',
      saudeDetalhe:
        'Hipertensa controlada. Respirar em todas as repetições; evitar cabeça abaixo do quadril.',
      semanas: [3, 3, 2, 3],
    },
    'tm-igor': { idade: 23, ultimoTreino: '2026-11-19', semanas: [2, 1, 0, 0] },
    'tm-otavio': { idade: 40, plano: '3x por semana', diasDeAtraso: 4, semanas: [3, 3, 2, 2] },
    'am-helena': { idade: 35, termoPendente: true },
    'am-rafa': { idade: 32, nota: 'Quer ganhar massa nas costas. Pegada aberta sem dor no ombro.' },
  },
  devedores: [
    {
      id: 'tm-otavio',
      plano: '3x por semana · mensal',
      centavos: 18990,
      diasDeAtraso: 4,
      venceuEm: '2026-12-05',
      historico: 'Pix enviado 1 vez.',
    },
  ],
  fichas: {
    'am-rafa': {
      objetivo: 'Hipertrofia',
      semanas: 8,
      publicadaEm: '2026-12-01T10:00:00-03:00',
      fichas: [
        {
          id: 'fi-a',
          nome: 'Ficha A',
          foco: 'Peito e tríceps',
          duracaoMin: 50,
          autoria: fichaCompleta.autoria,
          itens: [
            {
              id: 'ex-supino',
              nome: 'Supino reto com barra',
              dica: null,
              series: 4,
              repeticoes: '10',
              cargaKg: 40,
              descansoSeg: 90,
            },
            {
              id: 'ex-crucifixo',
              nome: 'Crucifixo com halteres',
              dica: null,
              series: 3,
              repeticoes: '12',
              cargaKg: 12,
              descansoSeg: 60,
            },
            {
              id: 'ex-inclinado',
              nome: 'Supino inclinado',
              dica: null,
              series: 3,
              repeticoes: '10',
              cargaKg: 14,
              descansoSeg: 60,
            },
            {
              id: 'ex-triceps',
              nome: 'Tríceps na polia',
              dica: null,
              series: 3,
              repeticoes: '12',
              cargaKg: 25,
              descansoSeg: 45,
            },
          ],
        },
        fichaCompleta,
        {
          id: 'fi-c',
          nome: 'Ficha C',
          foco: 'Pernas',
          duracaoMin: 55,
          autoria: fichaCompleta.autoria,
          itens: [
            {
              id: 'ex-agacha',
              nome: 'Agachamento livre',
              dica: null,
              series: 4,
              repeticoes: '8',
              cargaKg: 50,
              descansoSeg: 120,
            },
            {
              id: 'ex-leg',
              nome: 'Leg press',
              dica: null,
              series: 3,
              repeticoes: '12',
              cargaKg: 120,
              descansoSeg: 90,
            },
            {
              id: 'ex-extensora',
              nome: 'Cadeira extensora',
              dica: null,
              series: 3,
              repeticoes: '15',
              cargaKg: 35,
              descansoSeg: 45,
            },
          ],
        },
      ],
    },
  },
};
