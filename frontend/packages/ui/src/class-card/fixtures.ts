import type { PessoaNaAula } from '../avatar-stack';
import type { ClassCardProps } from './class-card';

/** Dados de exemplo para histórias e testes do ClassCard. */
const NOMES = [
  'Marina Alves',
  'Thiago Lima',
  'Gabi Rocha',
  'Diego Santos',
  'Lucas Uchoa',
  'Nina Ito',
  'João Pedro',
  'Carla Souza',
  'Helena Costa',
  'Gustavo Prado',
  'Paula Reis',
];

export const PESSOAS: PessoaNaAula[] = NOMES.map((nome, i) => ({
  id: `p${i}`,
  nome,
  iniciais: nome
    .split(' ')
    .map((p) => p[0])
    .join(''),
  cor: ((i % 6) + 1) as PessoaNaAula['cor'],
}));

export const BASE: Omit<ClassCardProps, 'aoAbrir'> = {
  hora: '18:00',
  duracao: '60 min',
  nome: 'CROSSFIT',
  cor: 'accent',
  coach: 'Bia',
  estado: 'aberta',
  quemVai: { modo: 'fotos', pessoas: PESSOAS.slice(0, 10), total: 10 },
  vagas: { ocupadas: 10, total: 16 },
};
