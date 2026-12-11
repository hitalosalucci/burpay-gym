import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Cover } from './index';

describe('Cover', () => {
  it('mostra o nome e a frase; o desenho é decorativo', () => {
    const { container } = render(<Cover linhas={['Usina', 'Box']} frase="Bora pro box." />);
    expect(screen.getByText(/Usina/)).toHaveTextContent('UsinaBox');
    expect(screen.getByText('Bora pro box.')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('rect.fill-bg')).toHaveLength(22);
  });
});
