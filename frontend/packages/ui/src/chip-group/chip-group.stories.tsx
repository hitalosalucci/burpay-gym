import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { ChipGroup } from './index';

const OPCOES = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'crossfit', rotulo: 'CrossFit', cor: 'accent' },
  { valor: 'lpo', rotulo: 'LPO', cor: 'secondary' },
  { valor: 'mobilidade', rotulo: 'Mobilidade', cor: 'info' },
] as const;

function Filtro({ inicial = 'todas' as string }) {
  const [v, setV] = useState(inicial);
  return <ChipGroup rotulo="Tipo de aula" opcoes={OPCOES} valor={v} aoMudar={setV} />;
}

const meta = {
  title: 'Componentes/ChipGroup',
  component: ChipGroup,
  args: { rotulo: 'Tipo de aula', opcoes: OPCOES, valor: 'todas', aoMudar: () => {} },
  render: () => <Filtro />,
  decorators: [(Story) => <div className="max-w-[390px] overflow-hidden px-4">{Story()}</div>],
} satisfies Meta<typeof ChipGroup<string>>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Todas: Historia = {};
export const Filtrado: Historia = { render: () => <Filtro inicial="lpo" /> };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
