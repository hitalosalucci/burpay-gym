import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from '../button';
import { Cadeado, SemSinal } from '../icones';
import { Banner } from './index';

const meta = {
  title: 'Componentes/Banner',
  component: Banner,
  args: {
    tom: 'info',
    titulo: '25/12: box fechado.',
    children: 'A semana não quebra a sequência.',
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Info: Historia = {};
export const Bloqueio: Historia = {
  args: {
    tom: 'perigo',
    icone: Cadeado,
    titulo: 'Check-in bloqueado.',
    children: 'Mensalidade em atraso há 6 dias.',
    acao: <Button bloco>PAGAR COM PIX</Button>,
  },
};
export const Atencao: Historia = {
  args: { tom: 'atencao', titulo: 'Quinta sem WOD.', children: 'Publicação automática às 20:00.' },
};
export const Sucesso: Historia = {
  args: { tom: 'sucesso', titulo: 'Pagamento confirmado.', children: 'Check-in liberado.' },
};
export const SemInternet: Historia = {
  args: {
    tom: 'atencao',
    icone: SemSinal,
    titulo: 'Sem internet.',
    children: 'Seu check-in é enviado quando a conexão voltar.',
  },
};

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-2">
      <Banner tom="perigo" icone={Cadeado} titulo="Check-in bloqueado.">
        Mensalidade em atraso há 6 dias.
      </Banner>
      <Banner tom="atencao" titulo="Quinta sem WOD.">
        Publicação automática às 20:00.
      </Banner>
      <Banner tom="info" titulo="25/12: box fechado.">
        A semana não quebra a sequência.
      </Banner>
      <Banner tom="sucesso" titulo="Pagamento confirmado.">
        Check-in liberado.
      </Banner>
    </div>
  ),
};
