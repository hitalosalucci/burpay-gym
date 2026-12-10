import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { academias } from '@burpay/mocks';
import { PaginaDeTeste } from './pagina-de-teste';

/** Página de teste da Fundação: confere marca, tema e cantos em cada academia. */
const meta = {
  title: 'Fundação/Página de teste',
  component: PaginaDeTeste,
  args: { grupo: 'storybook', academia: academias[0]!, sessao: null },
} satisfies Meta<typeof PaginaDeTeste>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const UsinaBox: Historia = { globals: { academia: 'usinabox' } };
export const AcademiaMare: Historia = {
  args: { academia: academias[1]! },
  globals: { academia: 'mare' },
};
export const ForjaBarbell: Historia = {
  args: { academia: academias[2]! },
  globals: { academia: 'forja' },
};
export const Plataforma: Historia = { args: { academia: null } };
