import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ActivityGrid } from './index';

/** Três treinos por semana, com duas semanas de férias. */
function dias(): string[] {
  const saida: string[] = [];
  const inicio = new Date('2026-06-15T12:00:00');
  for (let w = 0; w < 25; w++) {
    for (const d of w === 11 || w === 12 ? [1] : [0, 2, 4]) {
      const x = new Date(inicio.getTime() + (w * 7 + d) * 86_400_000);
      saida.push(x.toISOString().slice(0, 10));
    }
  }
  return [...saida, '2026-12-07', '2026-12-08'];
}

const meta = {
  title: 'Componentes/ActivityGrid',
  component: ActivityGrid,
  args: { dias: dias(), hoje: '2026-12-09' },
  decorators: [(Story) => <div className="max-w-[358px]">{Story()}</div>],
} satisfies Meta<typeof ActivityGrid>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const SeisMeses: Historia = {};
export const ComecandoAgora: Historia = { args: { dias: ['2026-12-07'] } };
export const DozeSemanas: Historia = { args: { semanas: 12 } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
