import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatTile, StatTiles } from './index';

describe('StatTiles', () => {
  it('liga cada número ao rótulo numa lista de definições', () => {
    render(
      <StatTiles>
        <StatTile valor="3/3" rotulo="meta" destaque />
        <StatTile valor={7} rotulo="semanas" />
        <StatTile valor={142} rotulo="aulas" />
      </StatTiles>,
    );
    expect(screen.getAllByRole('term')).toHaveLength(3);
    expect(screen.getAllByRole('definition')).toHaveLength(3);
    expect(screen.getByText('3/3').className).toContain('text-accent-ink');
  });
});
