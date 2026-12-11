import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NoticeRow } from './index';

const meta = {
  title: 'Componentes/NoticeRow',
  component: NoticeRow,
  args: {
    categoria: 'evento',
    titulo: 'Aulão de fim de ano',
    contexto: 'sáb 19/12, 9h',
    render: <a href="#evento" />,
  },
} satisfies Meta<typeof NoticeRow>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Evento: Historia = {};
export const Pagamento: Historia = {
  args: {
    categoria: 'pagamento',
    titulo: 'Mensalidade vence em 3 dias',
    contexto: 'R$ 189,90',
    novo: true,
  },
};
export const SemLink: Historia = {
  args: { render: undefined, categoria: 'geral', titulo: 'Sábado muda de horário' },
};

export const SeisCategorias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <div className="flex flex-col gap-2">
      <NoticeRow
        categoria="geral"
        titulo="Sábado muda de horário"
        contexto="hoje"
        render={<a href="#a" />}
      />
      <NoticeRow
        categoria="aula"
        titulo="Aula das 19:00 lotou"
        contexto="você está na fila"
        render={<a href="#b" />}
      />
      <NoticeRow
        categoria="evento"
        titulo="Aulão de fim de ano"
        contexto="sáb 19/12, 9h"
        render={<a href="#c" />}
      />
      <NoticeRow
        categoria="pagamento"
        titulo="Mensalidade vence em 3 dias"
        contexto="R$ 189,90"
        novo
        render={<a href="#d" />}
      />
      <NoticeRow categoria="treino" titulo="WOD de amanhã publicado" render={<a href="#e" />} />
      <NoticeRow
        categoria="lembrete"
        titulo="Lembrete"
        contexto="confirme a aula de amanhã"
        render={<a href="#f" />}
      />
    </div>
  ),
};
