import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Megafone } from '../icones';
import { Modal } from './index';

const meta = {
  title: 'Componentes/Modal',
  component: Modal,
  args: {
    aberto: true,
    aoConfirmar: () => {},
    titulo: 'Sábado muda de horário',
    sobretitulo: 'Aviso da Usina · hoje, 18:12',
    faixa: 'bg-notice-general',
    selo: (
      <span className="flex size-6 items-center justify-center rounded-[calc(var(--r-card)/3)] bg-notice-general text-on-notice">
        <Megafone tamanho={14} />
      </span>
    ),
    confirmar: 'LI E ENTENDI',
    nota: 'A Usina pediu que você confirme a leitura.',
    children: (
      <>
        <p className="m-0">
          A partir de <strong className="font-semibold">sábado, 12/12</strong>, as aulas de sábado
          passam a ser às <strong className="font-semibold">08:00 e 09:30</strong>.
        </p>
        <p className="m-0 text-text-muted">
          Quem tinha reserva às 10:00 foi movido para as 09:30. Se não servir, cancele sem falta até
          sexta.
        </p>
      </>
    ),
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const AvisoComConfirmacao: Historia = {};
export const SemFaixa: Historia = {
  args: { faixa: undefined, selo: undefined, sobretitulo: undefined },
};
