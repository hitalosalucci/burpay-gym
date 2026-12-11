import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Stepper } from './index';

function Meta_({ inicial = 3 }: { inicial?: number }) {
  const [v, setV] = useState(inicial);
  return (
    <Stepper
      valor={v}
      min={2}
      max={6}
      aoMudar={setV}
      unidade="dias por semana"
      rotuloMenos="Menos um dia"
      rotuloMais="Mais um dia"
    />
  );
}

const meta = { title: 'Componentes/Stepper', component: Meta_ } satisfies Meta<typeof Meta_>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Meio: Historia = {};
export const NoMinimo: Historia = { args: { inicial: 2 } };
export const NoMaximo: Historia = { args: { inicial: 6 } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
