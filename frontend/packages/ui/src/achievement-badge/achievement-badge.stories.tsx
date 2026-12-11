import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AchievementBadge } from './index';

const meta = {
  title: 'Componentes/AchievementBadge',
  component: AchievementBadge,
  args: { marco: '10', nivel: 'verde', rotulo: '10 aulas' },
} satisfies Meta<typeof AchievementBadge>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Verde: Historia = {};
export const Amarela: Historia = { args: { marco: '50', nivel: 'amarelo', rotulo: '50 aulas' } };
export const Azul: Historia = { args: { marco: '12', nivel: 'azul', rotulo: '12 semanas' } };
export const Vermelha: Historia = { args: { marco: '1', nivel: 'vermelho', rotulo: '1 ano' } };
export const Bloqueada: Historia = {
  args: { marco: '26', nivel: 'azul', rotulo: '26 semanas', bloqueada: true },
};
export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="grid grid-cols-5 gap-1.5">
      <AchievementBadge marco="10" nivel="verde" rotulo="10 aulas" tamanho={50} />
      <AchievementBadge marco="50" nivel="amarelo" rotulo="50 aulas" tamanho={50} />
      <AchievementBadge marco="12" nivel="azul" rotulo="12 sem." tamanho={50} />
      <AchievementBadge marco="1" nivel="vermelho" rotulo="1 ano" tamanho={50} />
      <AchievementBadge marco="26" nivel="azul" rotulo="26 sem." tamanho={50} bloqueada />
    </div>
  ),
};
