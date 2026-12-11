import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { CodeField } from './index';

function Controlado(props: { inicial?: string; erro?: string; ajuda?: string }) {
  const [v, setV] = useState(props.inicial ?? '');
  return (
    <CodeField
      rotulo="Código do box"
      value={v}
      onValueChange={setV}
      erro={props.erro}
      ajuda={props.ajuda}
      placeholder="USINA"
    />
  );
}

const meta = { title: 'Componentes/CodeField', component: Controlado } satisfies Meta<
  typeof Controlado
>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Vazio: Historia = { args: { ajuda: 'Está no link ou no cartaz do box.' } };
export const Preenchido: Historia = { args: { inicial: 'USINA' } };
export const NaoEncontrado: Historia = {
  args: { inicial: 'USINO', erro: 'Nenhum box com esse código. Confira com o seu box.' },
};
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  args: { inicial: 'MARE' },
};
