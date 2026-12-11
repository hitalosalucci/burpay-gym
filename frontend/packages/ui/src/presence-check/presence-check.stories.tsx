import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ListRow } from '../list-row';
import { PresenceCheck } from './index';

const meta = {
  title: 'Componentes/PresenceCheck',
  component: PresenceCheck,
  args: { nome: 'Rafa Nunes' },
} satisfies Meta<typeof PresenceCheck>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Marcado: Historia = { args: { padrao: true } };
export const Desmarcado: Historia = {};
export const Desabilitado: Historia = { args: { padrao: true, disabled: true } };
export const NaChamada: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div>
      <ListRow
        nome="Rafa Nunes"
        iniciais="RN"
        etiqueta="Meta da semana batida"
        acao={<PresenceCheck nome="Rafa Nunes" padrao />}
      />
      <ListRow
        nome="Caio Ribeiro"
        iniciais="CR"
        etiqueta="Em atraso · 6 dias"
        tom="perigo"
        acao={<PresenceCheck nome="Caio Ribeiro" />}
      />
    </div>
  ),
};
