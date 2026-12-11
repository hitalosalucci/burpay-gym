import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Cadeado } from '../icones';
import { StatusChip } from './index';

const meta = {
  title: 'Componentes/StatusChip',
  component: StatusChip,
  args: { tom: 'sucesso', children: 'Em dia' },
} satisfies Meta<typeof StatusChip>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const EmDia: Historia = {};
export const VenceEmBreve: Historia = { args: { tom: 'atencao', children: 'Vence em 3 dias' } };
export const EmAtraso: Historia = { args: { tom: 'perigo', children: 'Em atraso · 6 dias' } };
export const Bloqueado: Historia = {
  args: { tom: 'bloqueio', children: 'Check-in bloqueado', icone: <Cadeado tamanho={14} /> },
};
export const PrimeiraAula: Historia = { args: { tom: 'info', children: 'Primeira aula' } };
export const Rascunho: Historia = { args: { tom: 'neutro', children: 'Rascunho' } };

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-wrap gap-2">
      <StatusChip tom="sucesso">Em dia</StatusChip>
      <StatusChip tom="atencao">Vence em 3 dias</StatusChip>
      <StatusChip tom="perigo">Em atraso · 6 dias</StatusChip>
      <StatusChip tom="bloqueio" icone={<Cadeado tamanho={14} />}>
        Check-in bloqueado
      </StatusChip>
      <StatusChip tom="info">Primeira aula</StatusChip>
      <StatusChip tom="neutro">Rascunho</StatusChip>
    </div>
  ),
};
