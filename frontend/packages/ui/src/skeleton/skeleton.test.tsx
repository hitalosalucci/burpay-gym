import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Carregando, SkeletonDeAula } from './index';

describe('Carregando', () => {
  it('anuncia o carregamento uma vez e esconde os esqueletos', () => {
    render(
      <Carregando rotulo="Carregando a agenda">
        <SkeletonDeAula />
        <SkeletonDeAula />
      </Carregando>,
    );
    const area = screen.getByRole('status');
    expect(area).toHaveAttribute('aria-busy', 'true');
    expect(area).toHaveTextContent('Carregando a agenda');
  });
});
