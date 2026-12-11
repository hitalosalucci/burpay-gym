import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './index';

function Teste() {
  const [v, setV] = useState(false);
  return (
    <Checkbox checked={v} aoMudar={setV}>
      Li e aceito os termos.
    </Checkbox>
  );
}

describe('Checkbox', () => {
  it('o texto ao lado dá o nome; toque e espaço marcam', async () => {
    render(<Teste />);
    const caixa = screen.getByRole('checkbox', { name: 'Li e aceito os termos.' });
    await userEvent.click(caixa);
    expect(caixa).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard(' ');
    expect(caixa).toHaveAttribute('aria-checked', 'false');
  });
});
