import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { SearchField } from './index';

function Controlado({ inicial = '' }: { inicial?: string }) {
  const [v, setV] = useState(inicial);
  return (
    <SearchField rotulo="Ou busque" value={v} onValueChange={setV} placeholder="Nome ou cidade" />
  );
}

const meta = { title: 'Componentes/SearchField', component: Controlado } satisfies Meta<
  typeof Controlado
>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Vazio: Historia = {};
export const ComTexto: Historia = { args: { inicial: 'usina' } };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  args: { inicial: 'maré' },
};
