import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PainelDeFolha } from '../sheet';
import { AttendeesSheet, QuemVai } from './index';
import { PRESENTES } from './fixtures';

const meta = {
  title: 'Componentes/AttendeesSheet',
  component: AttendeesSheet,
  args: { aberta: true, aoMudar: () => {}, total: 10, pessoas: PRESENTES },
} satisfies Meta<typeof AttendeesSheet>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const QuemVaiNaAula: Historia = {};
export const QuemFoi: Historia = { args: { passada: true, total: 12 } };
export const ComVoltar: Historia = {
  args: { voltar: { rotulo: '18:00 · CROSSFIT', aoVoltar: () => {} } },
};
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <PainelDeFolha>
      <QuemVai total={10} pessoas={PRESENTES.slice(5)} />
    </PainelDeFolha>
  ),
};
