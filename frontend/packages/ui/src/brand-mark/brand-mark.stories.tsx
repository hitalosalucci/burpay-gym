import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BrandMark } from './index';

const meta = {
  title: 'Componentes/BrandMark',
  component: BrandMark,
  args: { sigla: 'UB' },
} satisfies Meta<typeof BrandMark>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Pequeno: Historia = {};
export const Medio: Historia = { args: { tamanho: 'medio' } };
export const GrandeInvertido: Historia = {
  args: { tamanho: 'grande', invertido: true },
  render: (args) => (
    <div className="bg-accent p-6">
      <BrandMark {...args} />
    </div>
  ),
};
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  args: { tamanho: 'medio' },
};
