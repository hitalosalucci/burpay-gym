import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Steps } from './index';

const meta = {
  title: 'Componentes/Steps',
  component: Steps,
  args: { atual: 4, total: 7 },
} satisfies Meta<typeof Steps>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const NoMeio: Historia = {};
export const Comeco: Historia = { args: { atual: 1 } };
export const Fim: Historia = { args: { atual: 7 } };
export const CincoPassos: Historia = { args: { atual: 2, total: 5 } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
export const ComNome: Historia = { args: { atual: 3, nome: 'Seus dados' } };
