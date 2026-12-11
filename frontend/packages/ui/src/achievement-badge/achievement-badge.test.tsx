import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AchievementBadge } from './index';

describe('AchievementBadge', () => {
  it('diz se está conquistada, sem depender da cor', () => {
    const { rerender } = render(<AchievementBadge marco="50" nivel="amarelo" rotulo="50 aulas" />);
    expect(screen.getByRole('figure')).toHaveTextContent('50 aulas, conquistada, anilha de 15 kg');
    rerender(<AchievementBadge marco="26" nivel="azul" rotulo="26 semanas" bloqueada />);
    expect(screen.getByRole('figure')).toHaveTextContent('26 semanas, ainda não conquistada');
  });
});
