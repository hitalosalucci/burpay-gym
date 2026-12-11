import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AgendaMes, Check, Fechar, Voltar } from '../icones';
import { Button, IconButton } from './index';

const meta = {
  title: 'Componentes/Button',
  component: Button,
  args: { children: 'FAZER CHECK-IN', variante: 'primario' },
  argTypes: {
    variante: {
      control: 'inline-radio',
      options: ['primario', 'secundario', 'fantasma', 'perigo'],
    },
    tamanho: { control: 'inline-radio', options: ['normal', 'pequeno'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Primario: Historia = { args: { icone: <Check espessura={2.5} tamanho={20} /> } };
export const Secundario: Historia = { args: { variante: 'secundario', children: 'Ver regras' } };
export const Fantasma: Historia = { args: { variante: 'fantasma', children: 'Outros horários' } };
export const Perigo: Historia = { args: { variante: 'perigo', children: 'Cancelar check-in' } };
export const PerigoComContorno: Historia = {
  args: { variante: 'perigo', contorno: true, children: 'Cancelar check-in' },
};
export const Pequeno: Historia = { args: { tamanho: 'pequeno', children: 'CHECK-IN' } };
export const Bloco: Historia = { args: { bloco: true, children: 'PAGAR COM PIX' } };
export const Desabilitado: Historia = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Button {...args} disabled>
        FECHADO
      </Button>
      <span className="text-caption text-text-muted">O check-in desta aula abre amanhã 17:00.</span>
    </div>
  ),
};
export const Carregando: Historia = { args: { carregando: true, children: 'PAGAR COM PIX' } };
export const ComoLink: Historia = {
  args: { render: <a href="#treino" />, children: 'VER O TREINO' },
};

export const BotoesDeIcone: Historia = {
  render: () => (
    <div className="flex gap-3">
      <IconButton rotulo="Voltar">
        <Voltar tamanho={20} />
      </IconButton>
      <IconButton rotulo="Ver o mês" variante="superficie">
        <AgendaMes tamanho={20} />
      </IconButton>
      <IconButton rotulo="Fechar" variante="limpo">
        <Fechar tamanho={20} />
      </IconButton>
    </div>
  ),
};

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-2.5">
      <Button icone={<Check espessura={2.5} tamanho={20} />}>FAZER CHECK-IN</Button>
      <div className="flex gap-2">
        <Button variante="secundario" className="flex-1">
          Ver regras
        </Button>
        <Button variante="fantasma" className="flex-1">
          Outros horários
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variante="perigo" className="flex-1">
          Cancelar check-in
        </Button>
        <Button disabled className="flex-1 text-[18px]">
          FECHADO
        </Button>
      </div>
    </div>
  ),
};
