import type { PessoaPresente } from './attendees-sheet';

const NOMES = [
  'Marina Alves',
  'Thiago Lima',
  'Carla Souza',
  'Diego Santos',
  'Lucas Uchoa',
  'Nina Ito',
  'João Pedro',
  'Helena Costa',
  'Gustavo Prado',
];

export const PRESENTES: PessoaPresente[] = [
  ...NOMES.map((nome, i) => ({
    id: `p${i}`,
    nome,
    iniciais: nome
      .split(' ')
      .map((p) => p[0])
      .join(''),
    cor: ((i % 6) + 1) as PessoaPresente['cor'],
    primeiraAula: nome === 'Carla Souza',
  })),
  { id: 'eu', nome: 'Rafael Nunes', iniciais: 'RN', cor: 1, voce: true },
];
