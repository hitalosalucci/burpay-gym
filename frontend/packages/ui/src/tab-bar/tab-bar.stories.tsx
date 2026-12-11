import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Agenda,
  Carteira,
  Equipe,
  Evolucao,
  Grafico,
  Inicio,
  Pessoa,
  Reticencias,
  Treino,
} from '../icones';
import { TabBar } from './index';

const ALUNO = [
  { rotulo: 'Início', icone: Inicio, href: '#inicio', atual: true },
  { rotulo: 'Agenda', icone: Agenda, href: '#agenda' },
  { rotulo: 'Treino', icone: Treino, href: '#treino' },
  { rotulo: 'Evolução', icone: Evolucao, href: '#evolucao' },
  { rotulo: 'Conta', icone: Pessoa, href: '#conta' },
];

const DONO = [
  { rotulo: 'Painel', icone: Grafico, href: '#painel', atual: true },
  { rotulo: 'Alunos', icone: Equipe, href: '#alunos' },
  { rotulo: 'Financeiro', icone: Carteira, href: '#financeiro' },
  { rotulo: 'Agenda', icone: Agenda, href: '#agenda' },
  { rotulo: 'Mais', icone: Reticencias, href: '#mais' },
];

const meta = {
  title: 'Componentes/TabBar',
  component: TabBar,
  args: { itens: ALUNO },
} satisfies Meta<typeof TabBar>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Aluno: Historia = {};
export const Dono: Historia = { args: { itens: DONO } };
export const Lateral: Historia = { args: { itens: DONO, variante: 'lateral', className: 'w-60' } };
export const NasTresAcademias: Historia = {
  parameters: {
    tresAcademias: true,
    // Só a vitrine põe três barras iguais na mesma página; no app há uma por tela.
    a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } },
  },
};
