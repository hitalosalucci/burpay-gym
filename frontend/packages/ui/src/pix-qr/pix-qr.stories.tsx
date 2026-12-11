import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PixQr } from './index';

const meta = {
  title: 'Componentes/PixQr',
  component: PixQr,
  args: { codigo: '00020126BR.GOV.BCB.PIX.BURPAY.USINA.PG-1.4500' },
} satisfies Meta<typeof PixQr>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Padrao: Historia = {};
export const Pequeno: Historia = { args: { tamanho: 120 } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
