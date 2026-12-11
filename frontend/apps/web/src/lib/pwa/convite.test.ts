import { describe, expect, it } from 'vitest';
import {
  arquivosDoAppInstalado,
  conviteDeInstalacao,
  ehCelular,
  type SituacaoDeInstalacao,
} from './convite';

const base: SituacaoDeInstalacao = {
  instalado: false,
  podeDireto: false,
  celular: true,
  dispensado: false,
  rota: '/',
};

describe('conviteDeInstalacao', () => {
  it('instala direto quando o navegador oferece', () => {
    expect(conviteDeInstalacao({ ...base, podeDireto: true })).toBe('direto');
    expect(conviteDeInstalacao({ ...base, podeDireto: true, celular: false })).toBe('direto');
  });

  it('no celular sem instalação direta (iPhone), leva às instruções', () => {
    expect(conviteDeInstalacao(base)).toBe('instrucoes');
  });

  it('no desktop sem instalação direta, não convida', () => {
    expect(conviteDeInstalacao({ ...base, celular: false })).toBeNull();
  });

  it('some no app instalado, depois de fechado e na própria tela de instalar', () => {
    expect(conviteDeInstalacao({ ...base, instalado: true, podeDireto: true })).toBeNull();
    expect(conviteDeInstalacao({ ...base, dispensado: true })).toBeNull();
    expect(conviteDeInstalacao({ ...base, rota: '/install' })).toBeNull();
  });
});

describe('ehCelular', () => {
  it('reconhece Android, iPhone e iPad', () => {
    expect(ehCelular('Mozilla/5.0 (Linux; Android 14) Mobile', 5)).toBe(true);
    expect(ehCelular('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
    expect(ehCelular('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
  });

  it('desktop não é celular', () => {
    expect(ehCelular('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(ehCelular('Mozilla/5.0 (X11; Linux x86_64) Chrome/140', 0)).toBe(false);
  });
});

describe('arquivosDoAppInstalado', () => {
  it('manifest e ícones no endereço da academia', () => {
    expect(arquivosDoAppInstalado((c) => `/mare${c}`)).toEqual([
      '/mare/manifest.webmanifest',
      '/mare/icons/192',
      '/mare/icons/512',
      '/mare/icons/maskable',
      '/mare/icons/apple',
    ]);
  });
});
