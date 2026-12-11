import type { DiaDoSeletor, MarcaDoDia } from './day-picker';

const SEMANA = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
const DETALHE = {
  treinou: 'de dezembro, você treinou',
  check: 'de dezembro, check-in feito',
  aula: 'de dezembro, 6 aulas',
  fechado: 'de dezembro, sem aulas',
} as const;

/** 14 dias a partir de segunda, 07/12/2026, com hoje na quarta (09/12). */
export const DIAS: DiaDoSeletor[] = Array.from({ length: 14 }, (_, i) => {
  const numero = 7 + i;
  const marca: MarcaDoDia =
    i % 7 === 6 ? 'fechado' : i === 0 || i === 1 ? 'treinou' : i === 3 ? 'check' : 'aula';
  return {
    data: `2026-12-${String(numero).padStart(2, '0')}`,
    semana: SEMANA[i % 7]!,
    numero,
    hoje: i === 2,
    marca,
    detalhe: DETALHE[marca],
  };
});
