import { describe, expect, it } from 'vitest';
import { Apelido } from '../sessao';
import { aberturaDaMarca, AberturaDaMarca, ABERTURA_PADRAO, Marca } from '../academia';
import { DURACAO_DA_ABERTURA, sugestoesDeApelido } from './boas-vindas';

describe('boas-vindas', () => {
  it('sugere apelido, primeiro nome e inicial do sobrenome, sem repetir', () => {
    expect(sugestoesDeApelido('rafael souza lima', 'Rafa')).toEqual([
      'Rafa',
      'Rafael',
      'Rafael L.',
    ]);
    expect(sugestoesDeApelido('Carla', 'carla')).toEqual(['carla']);
    expect(sugestoesDeApelido('  ')).toEqual([]);
  });

  it('valida o apelido', () => {
    expect(Apelido.safeParse(' Rafa ').data).toBe('Rafa');
    expect(Apelido.safeParse('R').success).toBe(false);
    expect(Apelido.safeParse('Zé Mário').success).toBe(true);
    expect(Apelido.safeParse('<b>').success).toBe(false);
    expect(Apelido.safeParse('a'.repeat(17)).success).toBe(false);
  });

  it('abertura padrão quando a academia não configurou', () => {
    expect(aberturaDaMarca({})).toEqual(ABERTURA_PADRAO);
    expect(DURACAO_DA_ABERTURA.rapida).toBeLessThan(DURACAO_DA_ABERTURA.normal);
  });

  it('aceita fundo em gradiente e logo enviada; recusa endereço estranho', () => {
    const ok = AberturaDaMarca.safeParse({
      ...ABERTURA_PADRAO,
      fundo: { tipo: 'gradiente', de: '#111111', ate: '#C8F03C', direcao: 'diagonal' },
      logo: { tipo: 'imagem', url: '/api/dev/arquivos/abc.png' },
    });
    expect(ok.success).toBe(true);
    const ruim = AberturaDaMarca.safeParse({
      ...ABERTURA_PADRAO,
      logo: { tipo: 'imagem', url: 'javascript:alert(1)' },
    });
    expect(ruim.success).toBe(false);
    expect(Marca.shape.abertura.isOptional()).toBe(true);
  });
});
