import type { DadosDaEquipe } from '../../agenda/tipos';

export const equipe: DadosDaEquipe = {
  pessoas: {
    'tf-nuno': { cancelouAte: '2026-12-31', plano: 'Barbell 3x' },
    'tf-hugo': {
      idade: 45,
      saude: 'Lombar: sem deadlift pesado',
      saudeDetalhe: 'Hérnia L4-L5 tratada. Deadlift até 60% e com cinto.',
      semanas: [3, 3, 3, 3],
    },
    'tf-jonas': { idade: 37, plano: 'Livre', diasDeAtraso: 8, semanas: [3, 2, 1, 0] },
    'tf-karen': { idade: 29, ultimoTreino: '2026-11-20', semanas: [3, 1, 0, 0] },
    'tf-ines': { idade: 26, aniversario: '12-09', semanas: [2, 3, 3, 3] },
    'fb-nina': { idade: 24, termoPendente: true },
  },
  devedores: [
    {
      id: 'tf-jonas',
      plano: 'Livre · mensal',
      centavos: 31900,
      diasDeAtraso: 8,
      venceuEm: '2026-12-01',
      historico: 'Pix enviado 3 vezes, sem resposta.',
    },
  ],
  fichas: {},
};
