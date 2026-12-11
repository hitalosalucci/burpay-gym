import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RankList } from './index';

const meta = {
  title: 'Componentes/RankList',
  component: RankList,
  args: {
    rotulo: 'Ranking de dezembro',
    linhas: [
      { posicao: 1, nome: 'Marina T.', valor: 8 },
      { posicao: 2, nome: 'Caio R.', valor: 7 },
      { posicao: 3, nome: 'Júlia M.', valor: 7 },
      { posicao: 14, nome: 'Você', valor: 5, voce: true },
    ],
  },
  decorators: [(Story) => <div className="max-w-[358px] px-2">{Story()}</div>],
} satisfies Meta<typeof RankList>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const RankingDoMes: Historia = {};
export const QuadroDaTurma: Historia = {
  args: {
    rotulo: 'Turma das 18:00, RX',
    tamanhoDoValor: 'medio',
    linhas: [
      { posicao: 1, nome: 'Marina A.', valor: '06:58', etiqueta: 'RX' },
      { posicao: 2, nome: 'Thiago L.', valor: '07:20', etiqueta: 'RX' },
      { posicao: 3, nome: 'Você', valor: '07:42', etiqueta: 'RX', voce: true },
      { posicao: 4, nome: 'Gabi R.', valor: '08:15', etiqueta: 'RX' },
      { posicao: 5, nome: 'Diego S.', valor: 'CAP + 6', etiqueta: 'RX' },
    ],
  },
};
export const VoceNaFrente: Historia = {
  args: {
    linhas: [
      { posicao: 1, nome: 'Você', valor: 9, voce: true },
      { posicao: 2, nome: 'Caio R.', valor: 7 },
    ],
  },
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
