import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Segmented } from './index';

const VERSOES = [
  { valor: 'rx', rotulo: 'RX' },
  { valor: 'scaled', rotulo: 'Scaled' },
  { valor: 'iniciante', rotulo: 'Iniciante' },
] as const;

function Versao({ inicial = 'rx' as 'rx' | 'scaled' | 'iniciante', disabled = false }) {
  const [v, setV] = useState(inicial);
  return (
    <Segmented
      rotulo="Versão do treino"
      opcoes={VERSOES}
      valor={v}
      aoMudar={setV}
      disabled={disabled}
    />
  );
}

const meta = {
  title: 'Componentes/Segmented',
  component: Segmented,
  args: { rotulo: 'Versão do treino', opcoes: VERSOES, valor: 'rx', aoMudar: () => {} },
  render: () => <Versao />,
} satisfies Meta<typeof Segmented<'rx' | 'scaled' | 'iniciante'>>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const TresOpcoes: Historia = {};
export const DuasOpcoes: Historia = {
  render: () => {
    const [v, setV] = useState<'escuro' | 'claro'>('escuro');
    return (
      <Segmented
        rotulo="Tema"
        opcoes={[
          { valor: 'escuro', rotulo: 'Escuro' },
          { valor: 'claro', rotulo: 'Claro' },
        ]}
        valor={v}
        aoMudar={setV}
      />
    );
  },
};
export const Desabilitado: Historia = { render: () => <Versao inicial="scaled" disabled /> };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
