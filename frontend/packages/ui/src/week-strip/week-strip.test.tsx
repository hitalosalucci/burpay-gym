import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeekStrip, type DiaDaSemana } from './index';

const DIAS: DiaDaSemana[] = [
  { rotulo: 'SEG', estado: 'treinou' },
  { rotulo: 'TER', estado: 'treinou' },
  { rotulo: 'HOJE', estado: 'hoje' },
  { rotulo: 'QUI', estado: 'feito' },
  { rotulo: 'SEX', estado: 'vazio' },
  { rotulo: 'SÁB', estado: 'vazio' },
  { rotulo: 'DOM', estado: 'fechado' },
];

describe('WeekStrip', () => {
  it('diz cada dia em texto, não só por cor', () => {
    render(<WeekStrip dias={DIAS} feitos={2} meta={3} sequencia={7} frase="Falta 1 treino." />);
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(screen.getByText('SEG').textContent).toBe('SEG: treinou');
    expect(screen.getByText('QUI').textContent).toBe('QUI: check-in feito');
    expect(screen.getByText('7 semanas')).toBeInTheDocument();
    expect(screen.getByText(/Falta 1 treino/)).toBeInTheDocument();
  });
});
