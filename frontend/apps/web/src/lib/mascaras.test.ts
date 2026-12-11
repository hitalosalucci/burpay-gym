import { describe, expect, it } from 'vitest';
import {
  dataParaIso,
  isoParaData,
  mascaraCartao,
  mascaraCelular,
  mascaraCpf,
  mascaraData,
  mascaraValidade,
  lerNumero,
  mascaraTempo,
} from './mascaras';

describe('máscaras', () => {
  it('data: digita e converte, recusando dia que não existe', () => {
    expect(mascaraData('14031994')).toBe('14/03/1994');
    expect(dataParaIso('14/03/1994')).toBe('1994-03-14');
    expect(dataParaIso('31/02/2000')).toBeNull();
    expect(isoParaData('1994-03-14')).toBe('14/03/1994');
  });
  it('cpf, celular, cartão e validade', () => {
    expect(mascaraCpf('12345678909')).toBe('123.456.789-09');
    expect(mascaraCelular('11987654321')).toBe('(11) 98765-4321');
    expect(mascaraCelular('1134567890')).toBe('(11) 3456-7890');
    expect(mascaraCartao('5502091233441234')).toBe('5502 0912 3344 1234');
    expect(mascaraValidade('0829')).toBe('08/29');
  });
  it('tempo e número', () => {
    expect(mascaraTempo('742')).toBe('7:42');
    expect(mascaraTempo('07:42')).toBe('07:42');
    expect(mascaraTempo('12')).toBe('12');
    expect(lerNumero('57,5')).toBe(57.5);
    expect(lerNumero('')).toBeNull();
    expect(lerNumero('abc')).toBeNull();
  });
});
