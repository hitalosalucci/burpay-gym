import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from '../button';
import { EmptyState } from './index';

const meta = {
  title: 'Componentes/EmptyState',
  component: EmptyState,
  args: { objeto: 'anilha', titulo: 'Sem aulas neste dia', texto: 'Descanso também conta.' },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const SemAula: Historia = {};
export const DiaFechado: Historia = {
  args: {
    tamanho: 'tela',
    titulo: 'Natal: box fechado',
    texto: 'Sem aulas na sexta, 25/12. Esta semana não quebra sua sequência.',
    acao: <Button variante="secundario">Ver sábado, 26/12</Button>,
  },
};
export const SemTreino: Historia = {
  args: {
    objeto: 'kettlebell',
    titulo: 'Treino sai às 20:00',
    texto: 'O coach publica o WOD na véspera.',
  },
};
export const SemAcesso: Historia = {
  args: {
    objeto: 'cone',
    tamanho: 'tela',
    titulo: 'Financeiro fechado para você',
    texto: 'Só o dono da Usina libera esta área.',
    acao: <Button variante="secundario">Pedir acesso ao dono</Button>,
  },
};
export const Bloqueado: Historia = {
  args: {
    objeto: 'cadeado',
    titulo: 'Check-in bloqueado',
    texto: 'Mensalidade em atraso há 6 dias.',
    acao: <Button>PAGAR COM PIX</Button>,
  },
};
export const SemInternet: Historia = {
  args: {
    objeto: 'sem-sinal',
    titulo: 'Sem internet',
    texto: 'Mostramos a agenda salva às 17:42.',
    acao: <Button variante="secundario">Tentar de novo</Button>,
  },
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
