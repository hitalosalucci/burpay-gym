import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Button } from '../button';
import { AlcaDeFolha, FecharFolha, PainelDeFolha, Sheet, tituloDeFolha } from './index';

const meta = {
  title: 'Componentes/Sheet',
  component: Sheet,
  args: {
    titulo: 'Aula lotada',
    descricao:
      'Você entra na fila em 4º. Se abrir vaga até 18:50, você entra sozinho e recebe aviso.',
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Historia = StoryObj<typeof meta>;

export const Aberta: Historia = {
  args: {
    aberta: true,
    acoes: <FecharFolha render={<Button bloco />}>ENTRAR NA FILA</FecharFolha>,
  },
};

export const DuasAcoes: Historia = {
  args: {
    aberta: true,
    titulo: 'Cancelar check-in?',
    descricao: 'Cancele até 17:00 sem contar falta.',
    acoes: (
      <>
        <FecharFolha render={<Button variante="perigo" contorno bloco />}>
          Cancelar check-in
        </FecharFolha>
        <FecharFolha render={<Button variante="secundario" bloco />}>Manter</FecharFolha>
      </>
    ),
  },
};

export const ComGatilho: Historia = {
  render: (args) => {
    const [aberta, setAberta] = useState(false);
    return (
      <>
        <Button onClick={() => setAberta(true)}>ABRIR FOLHA</Button>
        <Sheet
          {...args}
          aberta={aberta}
          aoMudar={setAberta}
          acoes={<FecharFolha render={<Button bloco />}>ENTRAR NA FILA</FecharFolha>}
        />
      </>
    );
  },
};

export const NasTresAcademias: Historia = {
  parameters: { tresAcademias: true },
  render: () => (
    <PainelDeFolha role="group" aria-label="Aula lotada">
      <AlcaDeFolha />
      <span className={tituloDeFolha}>AULA LOTADA</span>
      <span className="text-[14px] leading-[1.4] text-text-muted">
        Você entra na fila em 4º. Se abrir vaga até 18:50, você entra sozinho e recebe aviso.
      </span>
      <Button bloco>ENTRAR NA FILA</Button>
    </PainelDeFolha>
  ),
};
