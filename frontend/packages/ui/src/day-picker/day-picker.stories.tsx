import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { DayPicker } from './index';
import { DIAS } from './fixtures';

function ComEstado({ inicial }: { inicial: string }) {
  const [dia, setDia] = useState(inicial);
  return <DayPicker dias={DIAS} selecionado={dia} aoEscolher={setDia} />;
}

const meta = {
  title: 'Componentes/DayPicker',
  component: DayPicker,
  args: { dias: DIAS, selecionado: '2026-12-09', aoEscolher: () => {} },
  decorators: [(Story) => <div className="max-w-[390px] overflow-hidden px-4">{Story()}</div>],
} satisfies Meta<typeof DayPicker>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const HojeEscolhido: Historia = { render: () => <ComEstado inicial="2026-12-09" /> };
export const OutroDia: Historia = { render: () => <ComEstado inicial="2026-12-10" /> };
export const DiaQueTreinou: Historia = { render: () => <ComEstado inicial="2026-12-07" /> };
export const DiaFechado: Historia = { render: () => <ComEstado inicial="2026-12-13" /> };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => <ComEstado inicial="2026-12-10" />,
};
