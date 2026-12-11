import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SkeletonDeAula } from '../skeleton';
import { AberturaDaAcademia } from './abertura-da-academia';
import { CarregandoDaMarca } from './carregando-da-marca';
import { FundoDeMarca } from './fundo-de-marca';
import { LogoAnimada } from './logo-animada';
import { MARCA_BOX_PRATA, MARCA_SEM_CAMADAS } from './marca.exemplo';
import { TransicaoDeMarca } from './transicao-de-marca';

/** Telas de marca da academia (ADR 0023), com a Box Prata e a mesma marca sem camadas. */
const meta = {
  title: 'Marca/Telas de marca',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Historia) => (
      <div className="relative flex h-[760px] w-[390px] flex-col overflow-hidden">
        <Historia />
      </div>
    ),
  ],
} satisfies Meta;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Abertura: Historia = {
  render: () => <AberturaDaAcademia marca={MARCA_BOX_PRATA} modo="previa" className="flex-1" />,
};

export const AberturaSemCamadas: Historia = {
  render: () => <AberturaDaAcademia marca={MARCA_SEM_CAMADAS} modo="previa" className="flex-1" />,
};

export const Entrada: Historia = {
  render: () => (
    <FundoDeMarca marca={MARCA_BOX_PRATA} tipo="entrada" className="flex flex-1 flex-col">
      <div className="relative z-10 flex flex-1 flex-col px-6 pt-16 pb-8">
        <LogoAnimada
          src={MARCA_BOX_PRATA.logos!.oficial}
          alt="Box Prata"
          animacao="parada"
          className="mx-auto w-[320px]"
        />
        <p className="mt-auto text-center font-display text-[17px] font-bold tracking-[6px] uppercase">
          {MARCA_BOX_PRATA.frase}
        </p>
      </div>
    </FundoDeMarca>
  ),
};

export const Transicao: Historia = {
  render: () => (
    <TransicaoDeMarca
      marca={MARCA_BOX_PRATA}
      titulo="CHECK-IN FEITO"
      detalhe="Hoje, 18:00 · Coach Yasmin"
      modo="previa"
      aoTerminar={() => {}}
    />
  ),
};

export const TransicaoSoTexto: Historia = {
  render: () => (
    <TransicaoDeMarca
      marca={MARCA_SEM_CAMADAS}
      titulo="CHECK-IN FEITO"
      detalhe="Hoje, 18:00 · Coach Yasmin"
      modo="previa"
      semMovimento
      aoTerminar={() => {}}
    />
  ),
};

export const Carregando: Historia = {
  render: () => (
    <div className="flex flex-col p-4">
      <CarregandoDaMarca marca={MARCA_BOX_PRATA} texto="Atualizando a agenda" atrasoMs={0}>
        <SkeletonDeAula />
        <SkeletonDeAula />
      </CarregandoDaMarca>
    </div>
  ),
};
