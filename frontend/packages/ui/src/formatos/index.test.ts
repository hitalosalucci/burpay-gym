import { describe, expect, it } from 'vitest';
import {
  diasAte,
  formatarCelular,
  formatarData,
  formatarDiaCurto,
  formatarDuracao,
  formatarHaQuanto,
  formatarHora,
  formatarKg,
  formatarMesPorExtenso,
  formatarTempo,
  formatarMesAno,
  formatarPreco,
  formatarReais,
  iniciais,
  nomeCurto,
  ordinal,
  plural,
  rotuloDoDia,
  tituloDoDia,
} from './index';

const AGORA = '2026-12-09T16:50:00-03:00'; // quarta

describe('datas no fuso da academia', () => {
  it('formata hora e data em America/Sao_Paulo, mesmo com o instante em UTC', () => {
    expect(formatarHora('2026-12-09T21:00:00Z')).toBe('18:00');
    expect(formatarData('2026-12-10T02:30:00Z')).toBe('09/12');
    expect(formatarHora('2026-12-09T21:00:00Z', 'America/Manaus')).toBe('17:00');
  });

  it('dá o dia da semana curto e o mês', () => {
    expect(formatarDiaCurto(AGORA)).toBe('QUA');
    expect(formatarDiaCurto('2026-12-12T09:00:00-03:00')).toBe('SÁB');
    expect(formatarMesAno(AGORA)).toBe('DEZEMBRO 2026');
  });

  it('conta dias de calendário, não 24 h', () => {
    expect(diasAte('2026-12-10T06:00:00-03:00', AGORA)).toBe(1);
    expect(diasAte('2026-12-09T23:59:00-03:00', AGORA)).toBe(0);
    expect(diasAte('2026-12-08T23:00:00-03:00', AGORA)).toBe(-1);
  });

  it('rotula o dia em relação a agora', () => {
    expect(rotuloDoDia('2026-12-09T17:00:00-03:00', AGORA)).toBe('hoje');
    expect(rotuloDoDia('2026-12-10T17:00:00-03:00', AGORA)).toBe('amanhã');
    expect(rotuloDoDia('2026-12-08T17:00:00-03:00', AGORA)).toBe('ontem');
    expect(rotuloDoDia('2026-12-11T17:00:00-03:00', AGORA)).toBe('sex');
    expect(tituloDoDia('2026-12-09T18:00:00-03:00', AGORA)).toBe('HOJE, 09/12');
    expect(tituloDoDia('2026-12-10T18:00:00-03:00', AGORA)).toBe('QUINTA, 10/12');
  });
});

describe('números e textos', () => {
  it('formata reais a partir de centavos', () => {
    expect(formatarReais(18990)).toBe('R$ 189,90');
    expect(formatarReais(0)).toBe('R$ 0,00');
    expect(formatarReais(123456)).toBe('R$ 1.234,56');
    expect(formatarPreco(28900)).toBe('R$ 289');
    expect(formatarPreco(18990)).toBe('R$ 189,90');
  });

  it('formata celular com 11 e 10 dígitos', () => {
    expect(formatarCelular('11987654321')).toBe('(11) 98765-4321');
    expect(formatarCelular('1134567890')).toBe('(11) 3456-7890');
    expect(formatarCelular('123')).toBe('123');
  });

  it('formata duração, plural e ordinal', () => {
    expect(formatarDuracao(45)).toBe('45 min');
    expect(formatarDuracao(60)).toBe('60 min');
    expect(formatarDuracao(90)).toBe('1h30');
    expect(formatarDuracao(120)).toBe('2h');
    expect(plural(1, 'vaga', 'vagas')).toBe('1 vaga');
    expect(plural(3, 'vaga', 'vagas')).toBe('3 vagas');
    expect(ordinal(4)).toBe('4º');
  });

  it('encurta nomes e tira iniciais', () => {
    expect(nomeCurto('Marina Alves')).toBe('Marina A.');
    expect(nomeCurto('João Pedro da Silva')).toBe('João S.');
    expect(nomeCurto('Rafa')).toBe('Rafa');
    expect(iniciais('Marina Alves')).toBe('MA');
    expect(iniciais('bia')).toBe('B');
  });
});

describe('formatos da Fase 4', () => {
  it('tempo e carga', () => {
    expect(formatarTempo(462)).toBe('7:42');
    expect(formatarTempo(462, true)).toBe('07:42');
    expect(formatarKg(57.5)).toBe('57,5 kg');
    expect(formatarKg(125)).toBe('125 kg');
  });

  it('mês por extenso', () => {
    expect(formatarMesPorExtenso('2026-03-02T12:00:00-03:00')).toBe('março de 2026');
  });

  it('há quanto tempo, como a central de avisos mostra', () => {
    expect(formatarHaQuanto('2026-12-09T16:50:00-03:00', AGORA)).toBe('agora');
    expect(formatarHaQuanto('2026-12-09T16:35:00-03:00', AGORA)).toBe('15 min');
    expect(formatarHaQuanto('2026-12-09T14:50:00-03:00', AGORA)).toBe('2 h');
    expect(formatarHaQuanto('2026-12-08T22:00:00-03:00', AGORA)).toBe('ontem');
    expect(formatarHaQuanto('2026-12-07T08:00:00-03:00', AGORA)).toBe('seg');
    expect(formatarHaQuanto('2026-11-30T12:00:00-03:00', AGORA)).toBe('30/11');
  });
});
