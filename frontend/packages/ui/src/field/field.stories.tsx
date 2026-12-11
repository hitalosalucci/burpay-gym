import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Field } from './index';

const meta = {
  title: 'Componentes/Field',
  component: Field,
  args: { rotulo: 'Celular', defaultValue: '(11) 98765-4321', inputMode: 'tel' },
} satisfies Meta<typeof Field>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Padrao: Historia = {};
export const ComAjuda: Historia = {
  args: {
    rotulo: 'E-mail',
    defaultValue: '',
    placeholder: 'voce@email.com',
    ajuda: 'Para o recibo do Pix.',
  },
};
export const ComErro: Historia = {
  args: { rotulo: 'CPF', defaultValue: '123.456.789-0', erro: 'Falta 1 número no CPF.' },
};
export const Desabilitado: Historia = { args: { disabled: true } };

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-3">
      <Field rotulo="Celular" defaultValue="(11) 98765-4321" />
      <Field rotulo="CPF" defaultValue="123.456.789-0" erro="Falta 1 número no CPF." />
    </div>
  ),
};
