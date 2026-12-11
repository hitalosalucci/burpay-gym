import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { IconButton } from '../button';
import { Reticencias } from '../icones';
import { Steps } from '../steps';
import { TopBar } from './index';

const meta = {
  title: 'Componentes/TopBar',
  component: TopBar,
  args: {
    voltar: <a href="#voltar" />,
    sobretitulo: 'Chamada · CrossFit',
    titulo: 'Hoje, 18:00',
  },
} satisfies Meta<typeof TopBar>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const ComVoltar: Historia = {};
export const SemVoltar: Historia = {
  args: { voltar: undefined, sobretitulo: undefined, titulo: 'Avisos' },
};
export const ComAcao: Historia = {
  args: {
    acao: (
      <IconButton rotulo="Mais opções">
        <Reticencias tamanho={20} />
      </IconButton>
    ),
  },
};
export const ComPassos: Historia = {
  args: { centro: <Steps atual={4} total={7} />, sobretitulo: undefined, titulo: undefined },
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
