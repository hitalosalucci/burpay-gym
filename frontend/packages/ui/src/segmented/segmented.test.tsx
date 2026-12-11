import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Segmented } from './index';

const OPCOES = [
  { valor: 'rx', rotulo: 'RX' },
  { valor: 'scaled', rotulo: 'Scaled' },
  { valor: 'iniciante', rotulo: 'Iniciante' },
] as const;

function Exemplo() {
  const [v, setV] = useState<'rx' | 'scaled' | 'iniciante'>('rx');
  return <Segmented rotulo="Versão do treino" opcoes={OPCOES} valor={v} aoMudar={setV} />;
}

describe('Segmented', () => {
  it('marca um só e troca ao tocar', async () => {
    render(<Exemplo />);
    expect(screen.getByRole('group', { name: 'Versão do treino' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RX' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Scaled' }));
    expect(screen.getByRole('button', { name: 'Scaled' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'RX' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('tocar no já escolhido não deixa o grupo vazio', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByRole('button', { name: 'RX' }));
    expect(screen.getByRole('button', { name: 'RX' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('anda com as setas do teclado', async () => {
    render(<Exemplo />);
    screen.getByRole('button', { name: 'RX' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Scaled' })).toHaveFocus();
  });
});
