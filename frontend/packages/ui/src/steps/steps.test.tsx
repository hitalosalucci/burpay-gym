import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Steps } from './index';

describe('Steps', () => {
  it('escreve o passo e pinta os segmentos feitos', () => {
    const { container } = render(<Steps atual={4} total={7} />);
    expect(screen.getByText('Passo 4 de 7')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-feito]')).toHaveLength(4);
    expect(container.querySelectorAll('span.h-1')).toHaveLength(7);
  });
});
