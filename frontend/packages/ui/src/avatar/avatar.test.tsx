import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, corDoAvatar } from './index';

describe('Avatar', () => {
  it('sem foto mostra as iniciais', () => {
    render(<Avatar nome="Marina Alves" iniciais="MA" cor={2} />);
    expect(screen.getByText('MA')).toBeInTheDocument();
  });

  it('a cor sai do id e é estável', () => {
    expect(corDoAvatar('us-rafa')).toBe(corDoAvatar('us-rafa'));
    const cores = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map(corDoAvatar));
    expect(cores.size).toBeGreaterThan(3);
    for (const c of cores) expect(c).toBeGreaterThanOrEqual(1);
  });
});
