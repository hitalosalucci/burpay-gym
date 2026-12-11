import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { OptionPills } from './index';

function Teste() {
  const [v, setV] = useState<'nao' | 'sim' | null>(null);
  return (
    <OptionPills
      rotulo="Sente dor no peito?"
      valor={v}
      aoMudar={setV}
      opcoes={[
        { valor: 'nao', rotulo: 'Não' },
        { valor: 'sim', rotulo: 'Sim', tom: 'atencao' },
      ]}
    />
  );
}

describe('OptionPills', () => {
  it('pergunta vira legenda; escolha única e não desmarca ao tocar de novo', async () => {
    render(<Teste />);
    expect(screen.getByRole('group', { name: 'Sente dor no peito?' })).toBeInTheDocument();
    const sim = screen.getByRole('button', { name: 'Sim' });
    await userEvent.click(sim);
    expect(sim).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(sim);
    expect(sim).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Não' }));
    expect(sim).toHaveAttribute('aria-pressed', 'false');
  });
});
