import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Cadeado } from '../icones';
import { StatusChip } from './index';

describe('StatusChip', () => {
  it('tem sempre texto, e bloqueio é sólido com ícone', () => {
    render(
      <StatusChip tom="bloqueio" icone={<Cadeado tamanho={14} />}>
        Check-in bloqueado
      </StatusChip>,
    );
    const chip = screen.getByText('Check-in bloqueado');
    expect(chip.className).toContain('bg-danger');
    expect(chip.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
