import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BASE, PESSOAS } from './fixtures';
import { ClassCard } from './index';

const meta = {
  title: 'Componentes/ClassCard',
  component: ClassCard,
  args: { ...BASE, aoAbrir: () => {}, aoFazerCheckin: () => {} },
  argTypes: {
    estado: {
      control: 'select',
      options: ['aberta', 'feito', 'treinou', 'encerrada', 'lotada', 'fila', 'abre'],
    },
  },
} satisfies Meta<typeof ClassCard>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Aberta: Historia = {};
export const CheckinFeito: Historia = {
  args: { estado: 'feito', vagas: { ocupadas: 11, total: 16 } },
};
export const Treinou: Historia = { args: { hora: '07:00', coach: 'Davi', estado: 'treinou' } };
export const Encerrada: Historia = { args: { hora: '06:00', estado: 'encerrada' } };
export const Lotada: Historia = {
  args: {
    hora: '19:00',
    coach: 'Davi',
    estado: 'lotada',
    rotuloEstado: 'Lotada · fila 3',
    quemVai: { modo: 'fotos', pessoas: PESSOAS, total: 16 },
    vagas: { ocupadas: 16, total: 16 },
  },
};
export const NaFila: Historia = {
  args: { ...Lotada.args, estado: 'fila', rotuloEstado: '4º na fila' },
};
export const AbreDepois: Historia = {
  args: {
    hora: '19:00',
    nome: 'LPO',
    cor: 'secondary',
    coach: 'Davi',
    estado: 'abre',
    rotuloEstado: 'Abre amanhã 19:00',
    quemVai: { modo: 'fotos', pessoas: PESSOAS.slice(0, 2), total: 2 },
    vagas: { ocupadas: 2, total: 10 },
  },
};
export const PoucasVagas: Historia = { args: { vagas: { ocupadas: 14, total: 16 } } };
export const SoONumero: Historia = { args: { quemVai: { ...BASE.quemVai, modo: 'numero' } } };
export const SemQuemVai: Historia = { args: { quemVai: { ...BASE.quemVai, modo: 'oculto' } } };
export const NinguemAinda: Historia = {
  args: {
    nome: 'MOBILIDADE',
    cor: 'info',
    coach: 'Lu',
    quemVai: { modo: 'fotos', pessoas: [], total: 0 },
    vagas: { ocupadas: 0, total: 12 },
  },
};

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <ClassCard {...args} {...Treinou.args} />
      <ClassCard {...args} />
      <ClassCard {...args} {...CheckinFeito.args} />
      <ClassCard {...args} {...Lotada.args} />
      <ClassCard {...args} {...AbreDepois.args} />
    </div>
  ),
};
