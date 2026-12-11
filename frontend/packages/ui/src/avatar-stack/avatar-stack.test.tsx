import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AvatarStack, resumoDeQuemVai, type PessoaNaAula } from './index';

const P = (n: number): PessoaNaAula[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i}`,
    nome: `Pessoa ${i}`,
    iniciais: `P${i}`,
    cor: ((i % 6) + 1) as PessoaNaAula['cor'],
  }));

describe('AvatarStack', () => {
  it('mostra até o máximo de rostos e o resto no resumo', () => {
    render(<AvatarStack pessoas={P(10)} total={10} maximo={3} />);
    expect(screen.getByText('P0')).toBeInTheDocument();
    expect(screen.queryByText('P3')).not.toBeInTheDocument();
    expect(screen.getByText('+7 vão')).toBeInTheDocument();
    expect(screen.getByText('10 vão')).toHaveClass('sr-only');
  });

  it('resume no passado e quando cabe todo mundo', () => {
    expect(resumoDeQuemVai(12, 5, true)).toBe('+7 foram');
    expect(resumoDeQuemVai(3, 3)).toBe('vão');
  });
});
