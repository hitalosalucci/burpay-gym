import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DayPicker } from './index';
import { DIAS } from './fixtures';

function Exemplo() {
  const [dia, setDia] = useState('2026-12-09');
  return <DayPicker dias={DIAS} selecionado={dia} aoEscolher={setDia} />;
}

describe('DayPicker', () => {
  it('mostra 14 dias, HOJE no lugar do dia da semana e o escolhido pressionado', () => {
    render(<Exemplo />);
    expect(screen.getAllByRole('button')).toHaveLength(14);
    const hoje = screen.getByRole('button', { name: 'HOJE 9 de dezembro, 6 aulas' });
    expect(hoje).toHaveAttribute('aria-pressed', 'true');
    expect(hoje).toHaveTextContent('HOJE');
  });

  it('escolhe ao tocar e anda com as setas', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByRole('button', { name: /^QUI 10 de dezembro/ }));
    expect(screen.getByRole('button', { name: /^QUI 10 de dezembro/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: /^SEX 11 de dezembro/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /^SEX 11 de dezembro/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
