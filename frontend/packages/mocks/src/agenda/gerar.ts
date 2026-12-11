import type { Academia, Aula } from '@burpay/contracts';
import { emDiaEHora, MINUTO, noFuso } from '@burpay/contracts/regras';
import type { Colega, FixturesDaAcademia } from './tipos';

/** Id estável da aula: aula-usina-20261209-1800. */
export function idDaAula(prefixo: string, dia: string, hora: string): string {
  return `aula-${prefixo}-${dia.replaceAll('-', '')}-${hora.replace(':', '')}`;
}

/** Lê o id da aula; null se não for um id gerado. */
export function lerIdDaAula(id: string): { prefixo: string; dia: string; hora: string } | null {
  const m = /^aula-([a-z0-9]+)-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(id);
  if (!m) return null;
  return { prefixo: m[1]!, dia: `${m[2]}-${m[3]}-${m[4]}`, hora: `${m[5]}:${m[6]}` };
}

/** Dia da semana de uma data ISO: 1 = segunda … 7 = domingo. */
export function diaDaSemana(dia: string): number {
  const d = noFuso(emDiaEHora(dia, '12:00')).getDay();
  return d === 0 ? 7 : d;
}

const numeroDoDia = (dia: string) =>
  Math.floor(emDiaEHora(dia, '12:00').getTime() / (24 * 60 * MINUTO));

/** Motivo do fechamento, se a academia fecha nesse dia. */
export function fechamentoDoDia(academia: Academia, dia: string): string | null {
  return academia.fechamentos.find((f) => f.data === dia)?.motivo ?? null;
}

/**
 * Aulas de um dia a partir da grade, com a lotação "dos outros" (sem o aluno logado).
 * Lotação determinística, no mesmo espírito do protótipo da agenda.
 */
export function aulasBaseDoDia(academia: Academia, fx: FixturesDaAcademia, dia: string): Aula[] {
  if (fechamentoDoDia(academia, dia)) return [];
  const dow = diaDaSemana(dia);
  const n = numeroDoDia(dia);
  return fx.grade
    .filter((h) => h.dias.includes(dow))
    .sort((a, b) => a.hora.localeCompare(b.hora))
    .map((h, j) => {
      const inicio = emDiaEHora(dia, h.hora);
      const cap = h.capacidade;
      const base = cap ?? 20;
      let ocupadas = Math.min(
        base,
        Math.round(base * (0.35 + ((((n * 7 + j * 3) % 6) + 6) % 6) * 0.1)),
      );
      let naFila = 0;
      if (h.cheia?.dias.includes(dow) && cap !== null) {
        ocupadas = cap;
        naFila = h.cheia.fila;
      }
      const ajuste = fx.ajustes[`${dia} ${h.hora}`];
      if (ajuste?.ocupadas !== undefined) ocupadas = ajuste.ocupadas;
      if (ajuste?.naFila !== undefined) naFila = ajuste.naFila;
      const coach = fx.coaches.find((c) => c.id === h.coachId) ?? fx.coaches[0]!;
      return {
        id: idDaAula(fx.prefixo, dia, h.hora),
        academiaId: academia.id,
        modalidadeId: h.modalidadeId,
        inicio: inicio.toISOString(),
        fim: new Date(inicio.getTime() + h.duracaoMin * MINUTO).toISOString(),
        sala: h.sala,
        coach,
        capacidade: cap,
        ocupadas,
        naFila,
        cancelada: false,
      };
    });
}

/** Aula pelo id (gerada da grade); null se não existir. */
export function aulaBasePorId(academia: Academia, fx: FixturesDaAcademia, id: string): Aula | null {
  const lido = lerIdDaAula(id);
  if (!lido || lido.prefixo !== fx.prefixo) return null;
  return aulasBaseDoDia(academia, fx, lido.dia).find((a) => a.id === id) ?? null;
}

/** Colegas na aula, em ordem estável, sem repetir. */
export function colegasNaAula(
  fx: FixturesDaAcademia,
  aulaId: string,
  quantidade: number,
): Colega[] {
  let h = 0;
  for (const c of aulaId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const inicio = h % fx.turma.length;
  return Array.from(
    { length: Math.min(quantidade, fx.turma.length) },
    (_, i) => fx.turma[(inicio + i) % fx.turma.length]!,
  );
}
