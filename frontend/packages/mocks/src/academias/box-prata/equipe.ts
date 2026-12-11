import type { DadosDaEquipe } from '../../agenda/tipos';

export const equipe: DadosDaEquipe = {
  pessoas: {
    'bp-marina': { idade: 29, desde: '2026-03-02', plano: '3x por semana', semanas: [3, 3, 2, 3] },
    'tp-lucas': { idade: 34, plano: 'Livre', semanas: [4, 5, 4, 4] },
    'tp-renata': {
      idade: 41,
      saude: 'Joelho esquerdo: sem salto',
      saudeDetalhe: 'Menisco operado em 2025. Box step-up no lugar de box jump.',
      semanas: [2, 2, 3, 2],
    },
    'tp-tiago': { idade: 22, plano: '3x por semana', diasDeAtraso: 4, semanas: [3, 2, 1, 1] },
  },
  devedores: [
    {
      id: 'tp-tiago',
      plano: '3x por semana · mensal',
      centavos: 18990,
      diasDeAtraso: 4,
      venceuEm: '2026-12-05',
      historico: 'Lembrete enviado pelo app.',
    },
  ],
  fichas: {},
};
