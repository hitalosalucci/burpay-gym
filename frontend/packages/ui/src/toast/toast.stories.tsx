import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useRef } from 'react';
import { expect, within } from 'storybook/test';
import { Button } from '../button';
import { ToastProvider, useToast, type MostrarToast } from './index';

function Disparo(props: MostrarToast & { automatico?: boolean }) {
  const toast = useToast();
  const { automatico = true, ...resto } = props;
  const mostrado = useRef(false);
  useEffect(() => {
    if (!automatico || mostrado.current) return;
    mostrado.current = true;
    // depois da montagem do provedor, que assina o gerenciador no efeito dele
    setTimeout(() => toast.mostrar(resto), 0);
  }, []);
  return (
    <Button variante="secundario" onClick={() => toast.mostrar(resto)}>
      Mostrar de novo
    </Button>
  );
}

const meta = {
  title: 'Componentes/Toast',
  component: Disparo,
  decorators: [(Story) => <ToastProvider distanciaDoFundo={24}>{Story()}</ToastProvider>],
  args: { texto: 'Check-in das 18:00 cancelado', duracao: 0 },
} satisfies Meta<typeof Disparo>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const ComDesfazer: Historia = {
  args: { acao: { rotulo: 'Desfazer', aoClicar: () => {} }, duracao: 0 },
  play: async ({ canvasElement }) => {
    const corpo = within(canvasElement.ownerDocument.body);
    await expect(await corpo.findByText('Check-in das 18:00 cancelado')).toBeInTheDocument();
  },
};
export const ContagemDoDesfazer: Historia = {
  args: { acao: { rotulo: 'Desfazer', aoClicar: () => {} }, duracao: 5000 },
};
export const Sucesso: Historia = { args: { texto: 'Aviso publicado', duracao: 0 } };
export const Erro: Historia = {
  args: { texto: 'Sem internet. Tente de novo quando voltar.', tom: 'erro', duracao: 0 },
};
