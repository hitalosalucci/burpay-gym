import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ANIMACOES_DA_ABERTURA } from '@burpay/contracts';
import { calcularAbertura } from '@burpay/tokens';
import { AnimacaoFitness, TelaDeAbertura } from './index';

const lima = calcularAbertura({ tipo: 'marca' }, '#C8F03C');

const meta = {
  title: 'Componentes/TelaDeAbertura',
  component: TelaDeAbertura,
  parameters: { layout: 'fullscreen' },
  args: {
    nome: 'Usina Box',
    sigla: 'UB',
    frase: 'Menos planilha, mais burpee.',
    animacao: 'chama',
    fundo: lima.fundo,
    tinta: lima.tinta,
    duracaoMs: 1800,
  },
  render: (args) => (
    <div className="h-[720px] w-[390px]">
      <TelaDeAbertura {...args} modo="previa" />
    </div>
  ),
} satisfies Meta<typeof TelaDeAbertura>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Chama: Historia = {};
export const Anilhas: Historia = { args: { animacao: 'anilhas' } };
export const Pulso: Historia = { args: { animacao: 'pulso' } };
export const Cronometro: Historia = { args: { animacao: 'cronometro' } };
export const Kettlebell: Historia = { args: { animacao: 'kettlebell' } };
export const SemAnimacao: Historia = { args: { animacao: 'nenhuma', mostrarNome: false } };

const gradiente = calcularAbertura(
  { tipo: 'gradiente', de: '#0B0C0A', ate: '#1D3557', direcao: 'diagonal' },
  '#C8F03C',
);
export const Gradiente: Historia = {
  args: { fundo: gradiente.fundo, tinta: gradiente.tinta, animacao: 'anilhas' },
};

const laranja = calcularAbertura({ tipo: 'marca' }, '#FF6A13');
export const ComLogoEnviada: Historia = {
  args: {
    nome: 'Academia Maré',
    sigla: 'AM',
    fundo: laranja.fundo,
    tinta: laranja.tinta,
    animacao: 'pulso',
    logoUrl:
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"%3E%3Cpath d="M0 40 Q30 10 60 40 T120 40" fill="none" stroke="black" stroke-width="10"/%3E%3C/svg%3E',
  },
};

/** A abertura vira a primeira tela do onboarding. */
export const Assentada: Historia = {
  args: {
    assentada: true,
    children: (
      <div className="flex flex-col gap-3 rounded-t-[24px] bg-bg p-6 text-text">
        <p className="m-0 font-display text-[32px] font-extrabold">Como a gente te chama?</p>
        <p className="m-0 text-text-muted">Conteúdo do onboarding entra aqui.</p>
      </div>
    ),
  },
};

export const TodasAsAnimacoes: Historia = {
  render: () => (
    <div className="grid grid-cols-3 gap-4 bg-accent p-6 text-on-accent">
      {ANIMACOES_DA_ABERTURA.filter((a) => a !== 'nenhuma').map((a) => (
        <figure key={a} className="m-0 flex flex-col items-center gap-2">
          <AnimacaoFitness tipo={a} className="h-16 w-32" />
          <figcaption className="text-[12px] font-semibold">{a}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
