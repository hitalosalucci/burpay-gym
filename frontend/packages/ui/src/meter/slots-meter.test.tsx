import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SlotsMeter } from './index';

describe('SlotsMeter', () => {
  it('é um meter com o texto das vagas', () => {
    render(<SlotsMeter ocupadas={10} total={16} />);
    const m = screen.getByRole('meter', { name: 'Vagas' });
    expect(m).toHaveAttribute('aria-valuenow', '10');
    expect(m).toHaveAttribute('aria-valuetext', '6 vagas livres de 16');
  });

  it('lotada diz sem vagas; detalhe tem um segmento por vaga', () => {
    const { container } = render(
      <SlotsMeter ocupadas={16} total={16} variante="vagas" minhaVaga />,
    );
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'Sem vagas');
    expect(container.querySelectorAll('.h-2\\.5')).toHaveLength(16);
    expect(container.querySelectorAll('.bg-accent')).toHaveLength(1);
  });
});
