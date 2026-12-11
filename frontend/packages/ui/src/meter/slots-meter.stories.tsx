import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SlotsMeter } from './index';

const meta = {
  title: 'Componentes/SlotsMeter',
  component: SlotsMeter,
  args: { ocupadas: 10, total: 16 },
} satisfies Meta<typeof SlotsMeter>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Barra: Historia = {};
export const BarraLotada: Historia = { args: { ocupadas: 16 } };
export const Vagas: Historia = { args: { variante: 'vagas', ocupadas: 11, minhaVaga: true } };
export const VagasLivres: Historia = { args: { variante: 'vagas', ocupadas: 3 } };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-3">
      <SlotsMeter ocupadas={10} total={16} />
      <SlotsMeter ocupadas={16} total={16} />
      <SlotsMeter ocupadas={11} total={16} variante="vagas" minhaVaga />
    </div>
  ),
};
