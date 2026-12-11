import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WeekStrip } from './index';

const meta = {
  title: 'Componentes/WeekStrip',
  component: WeekStrip,
  args: {
    feitos: 2,
    meta: 3,
    sequencia: 7,
    frase: 'Falta 1 treino.',
    dias: [
      { rotulo: 'SEG', estado: 'treinou' },
      { rotulo: 'TER', estado: 'treinou' },
      { rotulo: 'HOJE', estado: 'hoje' },
      { rotulo: 'QUI', estado: 'feito' },
      { rotulo: 'SEX', estado: 'vazio' },
      { rotulo: 'SÁB', estado: 'vazio' },
      { rotulo: 'DOM', estado: 'fechado' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-[390px] rounded-card border border-border bg-surface p-4">
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof WeekStrip>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const NoMeioDaSemana: Historia = {};
export const ComFalta: Historia = {
  args: {
    feitos: 1,
    sequencia: undefined,
    dias: [
      { rotulo: 'SEG', estado: 'treinou' },
      { rotulo: 'TER', estado: 'falta' },
      { rotulo: 'HOJE', estado: 'hoje' },
      { rotulo: 'QUI', estado: 'feito' },
      { rotulo: 'SEX', estado: 'vazio' },
      { rotulo: 'SÁB', estado: 'fechado' },
      { rotulo: 'DOM', estado: 'vazio' },
    ],
  },
};
export const MetaBatida: Historia = {
  args: {
    feitos: 3,
    frase: undefined,
    sequencia: 8,
    dias: [
      { rotulo: 'SEG', estado: 'treinou' },
      { rotulo: 'TER', estado: 'treinou' },
      { rotulo: 'QUA', estado: 'treinou' },
      { rotulo: 'HOJE', estado: 'hoje' },
      { rotulo: 'SEX', estado: 'vazio' },
      { rotulo: 'SÁB', estado: 'vazio' },
      { rotulo: 'DOM', estado: 'fechado' },
    ],
  },
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
