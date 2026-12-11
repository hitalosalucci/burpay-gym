import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Cover } from './index';

const meta = {
  title: 'Componentes/Cover',
  component: Cover,
  args: { linhas: ['Burpay', 'Gym'], frase: 'Menos planilha, mais burpee.' },
} satisfies Meta<typeof Cover>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Plataforma: Historia = {};
export const DaAcademia: Historia = { args: { linhas: ['Usina', 'Box'], frase: 'Bora pro box.' } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
