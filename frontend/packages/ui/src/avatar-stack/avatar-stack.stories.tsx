import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AvatarStack, type PessoaNaAula } from './index';

const NOMES = [
  'Marina Alves',
  'Thiago Lima',
  'Gabi Rocha',
  'Diego Santos',
  'Lucas Uchoa',
  'Nina Ito',
];
const PESSOAS: PessoaNaAula[] = NOMES.map((nome, i) => ({
  id: `p${i}`,
  nome,
  iniciais: nome
    .split(' ')
    .map((p) => p[0])
    .join(''),
  cor: ((i % 6) + 1) as PessoaNaAula['cor'],
}));

const meta = {
  title: 'Componentes/AvatarStack',
  component: AvatarStack,
  args: { pessoas: PESSOAS, total: 10, maximo: 3 },
  decorators: [(Story) => <div className="rounded-card bg-surface p-3">{Story()}</div>],
} satisfies Meta<typeof AvatarStack>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const NoCard: Historia = {};
export const NoDetalhe: Historia = { args: { maximo: 5, tamanho: 30 } };
export const Poucos: Historia = { args: { pessoas: PESSOAS.slice(0, 2), total: 2 } };
export const AulaPassada: Historia = { args: { total: 12, passada: true } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
