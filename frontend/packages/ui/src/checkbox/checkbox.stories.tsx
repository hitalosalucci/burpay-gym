import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Checkbox } from './index';

function Termos({ inicial = false, erro }: { inicial?: boolean; erro?: string }) {
  const [v, setV] = useState(inicial);
  return (
    <Checkbox checked={v} aoMudar={setV} erro={erro}>
      Li e aceito os <a href="#termos">termos de uso</a> e a{' '}
      <a href="#privacidade">política de privacidade</a>.
    </Checkbox>
  );
}

const meta = { title: 'Componentes/Checkbox', component: Termos } satisfies Meta<typeof Termos>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Desmarcado: Historia = {};
export const Marcado: Historia = { args: { inicial: true } };
export const ComErro: Historia = { args: { erro: 'Aceite os termos para seguir.' } };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  args: { inicial: true },
};
