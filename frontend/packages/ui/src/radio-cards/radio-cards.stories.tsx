import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { RadioCards } from './index';

const PLANOS = [
  {
    valor: 'livre',
    titulo: 'Livre',
    descricao: 'Aulas sem limite',
    lado: <Preco v="R$ 289" />,
    rodape: 'Cartão ou Pix, todo mês.',
  },
  {
    valor: '3x',
    titulo: '3x por semana',
    descricao: 'Até 3 aulas de seg. a dom.',
    lado: <Preco v="R$ 229" />,
    rodape: 'Cartão ou Pix, todo mês.',
  },
  {
    valor: '2x',
    titulo: '2x por semana',
    descricao: 'Até 2 aulas de seg. a dom.',
    lado: <Preco v="R$ 189" />,
    rodape: 'Cartão ou Pix, todo mês.',
  },
] as const;

function Preco({ v }: { v: string }) {
  return (
    <span className="flex flex-col items-end">
      <span className="font-display text-[22px] leading-none font-extrabold">{v}</span>
      <span className="text-[12px] text-text-muted">por mês</span>
    </span>
  );
}

function Controlado({ inicial = '3x' }: { inicial?: 'livre' | '3x' | '2x' | null }) {
  const [v, setV] = useState<'livre' | '3x' | '2x' | null>(inicial);
  return <RadioCards rotulo="Planos" opcoes={PLANOS} valor={v} aoMudar={setV} />;
}

const meta = { title: 'Componentes/RadioCards', component: Controlado } satisfies Meta<
  typeof Controlado
>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Escolhido: Historia = {};
export const SemEscolha: Historia = { args: { inicial: null } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
