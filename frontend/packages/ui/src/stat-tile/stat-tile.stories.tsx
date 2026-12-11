import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { StatTile, StatTiles } from './index';

const meta = {
  title: 'Componentes/StatTile',
  component: StatTile,
  args: { valor: 7, rotulo: 'semanas' },
  render: () => (
    <StatTiles>
      <StatTile valor="3/3" rotulo="meta" destaque />
      <StatTile valor={7} rotulo="semanas" />
      <StatTile valor={142} rotulo="aulas" />
    </StatTiles>
  ),
} satisfies Meta<typeof StatTile>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Trio: Historia = {};
export const SemDestaque: Historia = {
  render: () => (
    <StatTiles>
      <StatTile valor="2/3" rotulo="meta" />
      <StatTile valor={6} rotulo="semanas" />
      <StatTile valor={141} rotulo="aulas no ano" />
    </StatTiles>
  ),
};
export const CartaoNoDesktop: Historia = {
  render: () => (
    <StatTiles cartao className="max-w-[520px]">
      <StatTile valor={184} rotulo="alunos ativos" />
      <StatTile valor="92%" rotulo="em dia" destaque />
      <StatTile valor={11} rotulo="em atraso" />
    </StatTiles>
  ),
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
