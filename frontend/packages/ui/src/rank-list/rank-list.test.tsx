import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RankList } from './index';

describe('RankList', () => {
  it('lista ordenada, com a sua linha marcada e o corte de posição', () => {
    const { container } = render(
      <RankList
        rotulo="Ranking de dezembro"
        linhas={[
          { posicao: 1, nome: 'Marina T.', valor: 8 },
          { posicao: 2, nome: 'Caio R.', valor: 7 },
          { posicao: 14, nome: 'Você', valor: 5, voce: true },
        ]}
      />,
    );
    const lista = screen.getByRole('list', { name: 'Ranking de dezembro' });
    expect(lista.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelector('[aria-current="true"]')?.textContent).toContain('Você');
    expect(container.textContent).toContain('⋮');
    expect(screen.getByText('1').className).toContain('text-accent-ink');
  });

  it('posições empatadas não marcam corte', () => {
    const { container } = render(
      <RankList
        rotulo="Turma"
        linhas={[
          { posicao: 1, nome: 'A', valor: '07:00' },
          { posicao: 2, nome: 'B', valor: '07:42' },
          { posicao: 2, nome: 'C', valor: '07:42' },
          { posicao: 4, nome: 'D', valor: '08:00' },
        ]}
      />,
    );
    expect(container.textContent).not.toContain('⋮');
  });
});
