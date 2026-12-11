import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from '../button';
import { ListRow } from './index';

const meta = {
  title: 'Componentes/ListRow',
  component: ListRow,
  args: { nome: 'Rafa Nunes', iniciais: 'RN', etiqueta: 'Meta da semana batida' },
} satisfies Meta<typeof ListRow>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Padrao: Historia = {};
export const EmAtraso: Historia = {
  args: {
    nome: 'Caio Ribeiro',
    iniciais: 'CR',
    etiqueta: 'Em atraso · 6 dias',
    tom: 'perigo',
    acao: (
      <Button variante="secundario" tamanho="pequeno">
        Cobrar
      </Button>
    ),
  },
};
export const PrimeiraAula: Historia = {
  args: { nome: 'Carla Souza', iniciais: 'CS', cor: 3, etiqueta: '1ª aula', tom: 'info' },
};
export const Restricao: Historia = {
  args: { nome: 'Helena Costa', iniciais: 'HC', etiqueta: 'Restrição: joelho', tom: 'atencao' },
};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
