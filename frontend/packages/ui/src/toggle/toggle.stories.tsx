import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Toggle } from './index';

const meta = {
  title: 'Componentes/Toggle',
  component: Toggle,
  args: { rotulo: 'Lembrete 2 h antes' },
} satisfies Meta<typeof Toggle>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Ligado: Historia = { args: { defaultChecked: true } };
export const Desligado: Historia = { args: { rotulo: 'Ranking para todos' } };
export const ComDescricao: Historia = {
  args: {
    rotulo: 'Fila de espera',
    descricao: 'Quem entra pela fila já fica com check-in feito.',
    defaultChecked: true,
  },
};
export const Desabilitado: Historia = { args: { disabled: true, defaultChecked: true } };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-2">
      <Toggle rotulo="Lembrete 2 h antes" defaultChecked />
      <Toggle rotulo="Ranking para todos" />
    </div>
  ),
};
