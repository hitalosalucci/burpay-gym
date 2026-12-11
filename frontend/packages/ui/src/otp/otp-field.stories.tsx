import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OtpField } from './index';

const meta = {
  title: 'Componentes/OtpField',
  component: OtpField,
  args: {},
} satisfies Meta<typeof OtpField>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Vazio: Historia = {};
export const Preenchendo: Historia = { args: { defaultValue: '123' } };
export const Completo: Historia = { args: { defaultValue: '123456' } };
export const ComErro: Historia = {
  args: { defaultValue: '123455', erro: 'Código errado. Confira o SMS e tente de novo.' },
};
export const Desabilitado: Historia = { args: { defaultValue: '123456', disabled: true } };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  args: { defaultValue: '1234' },
};
