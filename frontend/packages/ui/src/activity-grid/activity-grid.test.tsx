import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActivityGrid } from './index';

describe('ActivityGrid', () => {
  it('uma coluna por semana, de segunda a domingo, até a semana de hoje', () => {
    const { container } = render(
      <ActivityGrid
        dias={['2026-12-07', '2026-12-08', '2026-11-30']}
        hoje="2026-12-09"
        semanas={2}
      />,
    );
    const celulas = [...container.querySelectorAll('[data-dia]')];
    expect(celulas).toHaveLength(14);
    expect(celulas[0]!.getAttribute('data-dia')).toBe('2026-11-30');
    expect(celulas[13]!.getAttribute('data-dia')).toBe('2026-12-13');
    const estado = (d: string) =>
      container.querySelector(`[data-dia="${d}"]`)!.getAttribute('data-estado');
    expect(estado('2026-12-07')).toBe('treinou');
    expect(estado('2026-12-09')).toBe('hoje');
    expect(estado('2026-12-10')).toBe('futuro');
    expect(estado('2026-12-01')).toBe('vazio');
  });

  it('descreve o total para leitor de tela', () => {
    render(
      <ActivityGrid
        dias={['2026-12-07', '2026-12-08', '2027-01-01']}
        hoje="2026-12-09"
        semanas={4}
      />,
    );
    expect(
      screen.getByRole('img', { name: '2 dias treinados nas últimas 4 semanas' }),
    ).toBeTruthy();
  });
});
