import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Carregando, Skeleton, SkeletonDeAula } from './index';

const meta = {
  title: 'Componentes/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Bloco: Historia = { args: { className: 'h-24 w-full' } };
export const AgendaCarregando: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <Carregando rotulo="Carregando a agenda">
      <Skeleton className="h-5 w-32" />
      <SkeletonDeAula />
      <SkeletonDeAula />
      <SkeletonDeAula />
    </Carregando>
  ),
};
