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
    expect(resolver('usinabox.burpay.app', '/agenda')).toEqual({
      tipo: 'academia',
      endereco: usina,
      rota: '/agenda',
      reescrever: true,
    });
  });

  it('subdomínio de academia em modo caminho: 308 para o caminho', () => {
    expect(resolver('mare.burpay.app', '/agenda', '?dia=2026-12-10')).toEqual({
      tipo: 'redirecionar',
      url: 'https://burpay.app/mare/agenda?dia=2026-12-10',
      status: 308,
    });
  });

  it('caminho de academia em modo subdomínio: 308 para o subdomínio', () => {
    expect(resolver('burpay.app', '/usinabox/agenda')).toEqual({
      tipo: 'redirecionar',
      url: 'https://usinabox.burpay.app/agenda',
      status: 308,
    });
  });

  it('caminho de academia em modo caminho: serve como está', () => {
    expect(resolver('burpay.app', '/mare/agenda')).toEqual({
      tipo: 'academia',
      endereco: mare,
      rota: '/agenda',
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
    expect(resolver('admin.burpay.app', '/cobranca')).toEqual({ tipo: 'admin', rota: '/cobranca' });
    expect(resolver('burpay.app', '/admin/saude')).toEqual({
      tipo: 'redirecionar',
      url: 'https://admin.burpay.app/saude',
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
    expect(resolver('mare.localhost:3000', '/agenda', '', DEV)).toEqual({
      tipo: 'redirecionar',
      url: 'http://localhost:3000/mare/agenda',
      status: 308,
    });
    expect(resolver('admin.localhost:3000', '/', '', DEV)).toEqual({ tipo: 'admin', rota: '/' });
    expect(resolver('LOCALHOST:3000', '/', '', DEV)).toEqual({ tipo: 'plataforma' });
  });
});

describe('rotaDaAcademia e urlDaAcademia', () => {
  it('nunca monta link à mão: subdomínio sem prefixo, caminho com o slug', () => {
    expect(rotaDaAcademia(usina, '/agenda')).toBe('/agenda');
    expect(rotaDaAcademia(usina, '/')).toBe('/');
    expect(rotaDaAcademia(mare, '/agenda?dia=2026-12-10')).toBe('/mare/agenda?dia=2026-12-10');
    expect(rotaDaAcademia(mare, '/')).toBe('/mare');
    expect(rotaDaAcademia(mare, 'agenda')).toBe('/mare/agenda');
  });

  it('url completa para ir de uma origem a outra', () => {
    expect(urlDaAcademia(usina, '/agenda', PROD)).toBe('https://usinabox.burpay.app/agenda');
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
    expect(resolver('usinabox.192.168.1.13.nip.io:3000', '/agenda', '', REDE)).toMatchObject({
      tipo: 'academia',
      rota: '/agenda',
    });
    expect(urlDaAcademia(usina, '/', REDE)).toBe('http://usinabox.192.168.1.13.nip.io:3000/');
  });
});

describe('rotas públicas', () => {
  it('abrem sem sessão', () => {
    for (const r of ['/boas-vindas', '/entrar', '/convite/ABC', '/cadastro/conta', '/instalar']) {
      expect(ehRotaPublica(r), r).toBe(true);
    }
  });
  it('o resto exige sessão', () => {
    for (const r of ['/', '/agenda', '/painel', '/entrarx', '/professor']) {
      expect(ehRotaPublica(r), r).toBe(false);
    }
  });
});
