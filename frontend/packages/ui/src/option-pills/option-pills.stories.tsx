import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { OptionPills } from './index';

function Origem({ inicial = null }: { inicial?: string | null }) {
  const [v, setV] = useState<string | null>(inicial);
  return (
    <OptionPills
      rotulo="Como conheceu o box?"
      valor={v}
      aoMudar={setV}
      opcoes={['Instagram', 'Indicação', 'Passei na frente', 'Outro'].map((o) => ({
        valor: o,
        rotulo: o,
      }))}
    />
  );
}

function Saude({ inicial = 'nao' }: { inicial?: 'nao' | 'sim' }) {
  const [v, setV] = useState<'nao' | 'sim'>(inicial);
  return (
    <OptionPills
      rotulo="Tem problema em osso ou articulação que piora com exercício?"
      layout="faixa"
      valor={v}
      aoMudar={setV}
      opcoes={[
        { valor: 'nao', rotulo: 'Não' },
        { valor: 'sim', rotulo: 'Sim', tom: 'atencao' },
      ]}
    />
  );
}

const meta = { title: 'Componentes/OptionPills', component: Origem } satisfies Meta<typeof Origem>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const SemResposta: Historia = {};
export const Respondida: Historia = { args: { inicial: 'Indicação' } };
export const SimEmAtencao: Historia = { render: () => <Saude inicial="sim" /> };
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-4">
      <Origem inicial="Instagram" />
      <Saude inicial="sim" />
    </div>
  ),
};
