import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Stepper } from './index';

function Meta_({ inicial = 3, compacto = false }: { inicial?: number; compacto?: boolean }) {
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
      compacto={compacto}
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
export const Compacto: Historia = { args: { compacto: true } };
