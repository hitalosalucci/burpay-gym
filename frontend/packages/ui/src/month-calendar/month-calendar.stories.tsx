import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import type { DiaDoCalendario } from './index';
import { MonthCalendar } from './index';

const DIAS: DiaDoCalendario[] = Array.from({ length: 31 }, (_, i) => {
  const n = i + 1;
  const data = `2026-12-${String(n).padStart(2, '0')}`;
  const domingo = (n + 1) % 7 === 0;
  return {
    data,
    marca: [1, 3, 4, 7, 8].includes(n)
      ? 'treinou'
      : n === 10
        ? 'check'
        : domingo || n === 25
          ? 'fechado'
          : 'aula',
    motivo: n === 25 ? 'Natal' : null,
    foraDaFaixa: n < 7 || n > 20,
  };
});

function Calendario() {
  const [dia, setDia] = useState('2026-12-09');
  return (
    <MonthCalendar
      titulo="Dezembro 2026"
      nomeDoMes="dezembro"
      dias={DIAS}
      hoje="2026-12-09"
      selecionado={dia}
      aoEscolher={setDia}
    />
  );
}

const meta = { title: 'Componentes/MonthCalendar', component: Calendario } satisfies Meta<
  typeof Calendario
>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Dezembro: Historia = {};
export const NasTresAcademias: Historia = { parameters: { tresAcademias: true } };
