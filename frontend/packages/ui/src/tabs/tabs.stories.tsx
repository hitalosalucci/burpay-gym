import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Tabs } from './index';

const ABAS = [
  { valor: 'lpo', rotulo: 'LPO', conteudo: <p className="m-0">Snatch 60 kg · Clean 85 kg</p> },
  {
    valor: 'ginastica',
    rotulo: 'Ginástica',
    conteudo: <p className="m-0">12 pull-ups seguidos</p>,
  },
  { valor: 'benchmarks', rotulo: 'Benchmarks', conteudo: <p className="m-0">Fran 6:42</p> },
];

const meta = {
  title: 'Componentes/Tabs',
  component: Tabs,
  args: { abas: ABAS },
} satisfies Meta<typeof Tabs<string>>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Recordes: Historia = {};
export const SegundaAba: Historia = { args: { padrao: 'ginastica' } };
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
