import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Avatar } from './index';

const meta = {
  title: 'Componentes/Avatar',
  component: Avatar,
  args: { nome: 'Marina Alves', iniciais: 'MA', cor: 1 },
} satisfies Meta<typeof Avatar>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const SeisCores: Historia = {
  render: () => (
    <div className="flex gap-2">
      {([1, 2, 3, 4, 5, 6] as const).map((c) => (
        <Avatar key={c} nome="Pessoa" iniciais="MA" cor={c} />
      ))}
    </div>
  ),
};
export const Neutro: Historia = { args: { cor: undefined, iniciais: 'RN', nome: 'Rafa Nunes' } };
export const Voce: Historia = {
  args: { destaque: true, iniciais: 'RN', nome: 'Rafa Nunes', tamanho: 38 },
};
export const Pequeno: Historia = { args: { tamanho: 22 } };
