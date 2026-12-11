import { describe, expect, it } from 'vitest';
import { SLUGS_RESERVADOS, type EnderecoAcademia } from '@burpay/contracts';
import {
  ehRotaPublica,
  protocoloDoDominio,
  resolverRequisicao,
  rotaDaAcademia,
  urlDaAcademia,
  type Dominio,
} from './endereco';

const PROD: Dominio = { raiz: 'burpay.app', protocolo: 'https' };
const DEV: Dominio = { raiz: 'localhost:3000', protocolo: 'http' };
const usina: EnderecoAcademia = { slug: 'usinabox', codigo: 'USINA', modo: 'subdominio' };
const mare: EnderecoAcademia = { slug: 'mare', codigo: 'MARE', modo: 'caminho' };
const ENDERECOS = [usina, mare];

const resolver = (host: string, caminho: string, busca = '', dominio = PROD) =>
  resolverRequisicao({ host, caminho, busca }, ENDERECOS, dominio);

describe('resolverRequisicao: tabela do ADR 0004', () => {
  it('subdomínio de academia em modo subdomínio: serve com rewrite', () => {
    expect(resolver('usinabox.burpay.app', '/schedule')).toEqual({
      tipo: 'academia',
      endereco: usina,
      rota: '/schedule',
      reescrever: true,
    });
  });

  it('subdomínio de academia em modo caminho: 308 para o caminho', () => {
    expect(resolver('mare.burpay.app', '/schedule', '?day=2026-12-10')).toEqual({
      tipo: 'redirecionar',
      url: 'https://burpay.app/mare/schedule?day=2026-12-10',
      status: 308,
    });
  });

  it('caminho de academia em modo subdomínio: 308 para o subdomínio', () => {
    expect(resolver('burpay.app', '/usinabox/schedule')).toEqual({
      tipo: 'redirecionar',
      url: 'https://usinabox.burpay.app/schedule',
      status: 308,
    });
  });

  it('caminho de academia em modo caminho: serve como está', () => {
    expect(resolver('burpay.app', '/mare/schedule')).toEqual({
      tipo: 'academia',
      endereco: mare,
      rota: '/schedule',
      reescrever: false,
    });
    expect(resolver('burpay.app', '/mare')).toMatchObject({ tipo: 'academia', rota: '/' });
  });

  it('domínio principal puro: busca da plataforma', () => {
    expect(resolver('burpay.app', '/')).toEqual({ tipo: 'plataforma' });
  });

  it('/c/CODIGO redireciona para o endereço da academia, nos dois modos', () => {
    expect(resolver('burpay.app', '/c/USINA')).toEqual({
      tipo: 'redirecionar',
      url: 'https://usinabox.burpay.app/',
      status: 307,
    });
    expect(resolver('burpay.app', '/c/mare')).toEqual({
      tipo: 'redirecionar',
      url: 'https://burpay.app/mare',
      status: 307,
    });
  });

  it('admin.burpay.app vai para a área do super-admin', () => {
    expect(resolver('admin.burpay.app', '/billing')).toEqual({ tipo: 'admin', rota: '/billing' });
    expect(resolver('burpay.app', '/admin/health')).toEqual({
      tipo: 'redirecionar',
      url: 'https://admin.burpay.app/health',
      status: 308,
    });
  });

  it('slug ou código inexistente: box não encontrado', () => {
    expect(resolver('burpay.app', '/naoexiste')).toEqual({
      tipo: 'nao-encontrado',
      procurado: 'naoexiste',
    });
    expect(resolver('xyz.burpay.app', '/')).toEqual({ tipo: 'nao-encontrado', procurado: 'xyz' });
    expect(resolver('burpay.app', '/c/NADA')).toEqual({
      tipo: 'nao-encontrado',
      procurado: 'NADA',
    });
  });

  it('slugs reservados nunca viram academia', () => {
    for (const slug of SLUGS_RESERVADOS.filter((s) => s !== 'c' && s !== 'admin')) {
      expect(resolver('burpay.app', `/${slug}`).tipo, slug).toBe('plataforma');
    }
  });

  it('funciona em desenvolvimento com *.localhost', () => {
    expect(resolver('usinabox.localhost:3000', '/', '', DEV)).toMatchObject({
      tipo: 'academia',
      reescrever: true,
    });
    expect(resolver('mare.localhost:3000', '/schedule', '', DEV)).toEqual({
      tipo: 'redirecionar',
      url: 'http://localhost:3000/mare/schedule',
      status: 308,
    });
    expect(resolver('admin.localhost:3000', '/', '', DEV)).toEqual({ tipo: 'admin', rota: '/' });
    expect(resolver('LOCALHOST:3000', '/', '', DEV)).toEqual({ tipo: 'plataforma' });
  });
});

describe('rotaDaAcademia e urlDaAcademia', () => {
  it('nunca monta link à mão: subdomínio sem prefixo, caminho com o slug', () => {
    expect(rotaDaAcademia(usina, '/schedule')).toBe('/schedule');
    expect(rotaDaAcademia(usina, '/')).toBe('/');
    expect(rotaDaAcademia(mare, '/schedule?day=2026-12-10')).toBe('/mare/schedule?day=2026-12-10');
    expect(rotaDaAcademia(mare, '/')).toBe('/mare');
    expect(rotaDaAcademia(mare, 'schedule')).toBe('/mare/schedule');
  });

  it('url completa para ir de uma origem a outra', () => {
    expect(urlDaAcademia(usina, '/schedule', PROD)).toBe('https://usinabox.burpay.app/schedule');
    expect(urlDaAcademia(mare, '/', DEV)).toBe('http://localhost:3000/mare');
  });
});

describe('protocoloDoDominio', () => {
  it('http só nos domínios de desenvolvimento, inclusive o IP da rede', () => {
    expect(protocoloDoDominio('localhost:3000')).toBe('http');
    expect(protocoloDoDominio('192.168.1.13.nip.io:3000')).toBe('http');
    expect(protocoloDoDominio('192-168-1-13.sslip.io:3000')).toBe('http');
    expect(protocoloDoDominio('burpay.app')).toBe('https');
  });

  it('subdomínio pelo IP da rede resolve a academia', () => {
    const REDE: Dominio = { raiz: '192.168.1.13.nip.io:3000', protocolo: 'http' };
    expect(resolver('usinabox.192.168.1.13.nip.io:3000', '/schedule', '', REDE)).toMatchObject({
      tipo: 'academia',
      rota: '/schedule',
    });
    expect(urlDaAcademia(usina, '/', REDE)).toBe('http://usinabox.192.168.1.13.nip.io:3000/');
  });
});

describe('rotas públicas', () => {
  it('abrem sem sessão', () => {
    for (const r of ['/welcome', '/sign-in', '/invite/ABC', '/sign-up/account', '/install']) {
      expect(ehRotaPublica(r), r).toBe(true);
    }
  });
  it('o resto exige sessão', () => {
    for (const r of ['/', '/schedule', '/dashboard', '/entrarx', '/coach']) {
      expect(ehRotaPublica(r), r).toBe(false);
    }
  });
});

describe('academia padrão no domínio principal', () => {
  const VERCEL: Dominio = { raiz: 'burpay-gym.vercel.app', protocolo: 'https', padrao: 'usinabox' };
  const r = (host: string, caminho: string, busca = '') =>
    resolverRequisicao({ host, caminho, busca }, ENDERECOS, VERCEL);

  it('a raiz e as rotas soltas abrem a academia padrão com rewrite', () => {
    expect(r('burpay-gym.vercel.app', '/')).toEqual({
      tipo: 'academia',
      endereco: usina,
      rota: '/',
      reescrever: true,
    });
    expect(r('burpay-gym.vercel.app', '/sign-in')).toMatchObject({
      tipo: 'academia',
      endereco: usina,
      rota: '/sign-in',
    });
  });

  it('o host de prévia também abre a academia padrão', () => {
    expect(r('burpay-gym-git-x.vercel.app', '/schedule')).toMatchObject({
      tipo: 'academia',
      endereco: usina,
      rota: '/schedule',
    });
  });

  it('as outras academias e o admin seguem a tabela', () => {
    expect(r('burpay-gym.vercel.app', '/mare/schedule')).toMatchObject({
      tipo: 'academia',
      endereco: mare,
      rota: '/schedule',
      reescrever: false,
    });
    expect(r('burpay-gym.vercel.app', '/admin')).toMatchObject({ tipo: 'redirecionar' });
  });

  it('sem padrão, nada muda', () => {
    expect(resolver('burpay.app', '/')).toEqual({ tipo: 'plataforma' });
    expect(urlDaAcademia(usina, '/', PROD)).toBe('https://usinabox.burpay.app/');
  });
});
