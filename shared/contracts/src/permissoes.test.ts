import { describe, expect, it } from 'vitest';
import { areaInicial, pode, permissoesEfetivas } from './permissoes';

describe('pode()', () => {
  it('sem sessão, nada pode', () => {
    expect(pode(null, 'agenda:ver')).toBe(false);
    expect(pode(undefined, 'agenda:ver')).toBe(false);
  });

  it('usa o padrão do perfil ativo', () => {
    expect(pode({ perfilAtivo: 'aluno' }, 'checkin:fazer')).toBe(true);
    expect(pode({ perfilAtivo: 'aluno' }, 'financeiro:ver')).toBe(false);
    expect(pode({ perfilAtivo: 'dono' }, 'financeiro:ver')).toBe(true);
    expect(pode({ perfilAtivo: 'dono' }, 'academias:gerenciar')).toBe(false);
    expect(pode({ perfilAtivo: 'superadmin' }, 'academias:gerenciar')).toBe(true);
    expect(pode({ perfilAtivo: 'recepcao' }, 'pagamentos:baixar')).toBe(true);
    expect(pode({ perfilAtivo: 'professor' }, 'pagamentos:baixar')).toBe(false);
  });

  it('a academia libera permissões configuráveis por perfil', () => {
    const sessao = {
      perfilAtivo: 'professor' as const,
      liberacoes: { professor: { liberar: ['financeiro:ver' as const], bloquear: [] } },
    };
    expect(pode(sessao, 'financeiro:ver')).toBe(true);
  });

  it('a academia bloqueia permissões configuráveis por perfil', () => {
    const sessao = {
      perfilAtivo: 'professor' as const,
      liberacoes: { professor: { liberar: [], bloquear: ['avisos:publicar' as const] } },
    };
    expect(pode(sessao, 'avisos:publicar')).toBe(false);
  });

  it('não libera o que não é configurável para o perfil', () => {
    const sessao = {
      perfilAtivo: 'recepcao' as const,
      liberacoes: { recepcao: { liberar: ['marca:editar' as const], bloquear: [] } },
    };
    expect(pode(sessao, 'marca:editar')).toBe(false);
  });

  it('ajustes não afetam aluno nem dono', () => {
    const sessao = {
      perfilAtivo: 'dono' as const,
      liberacoes: { dono: { liberar: [], bloquear: ['financeiro:ver' as const] } },
    };
    expect(pode(sessao, 'financeiro:ver')).toBe(true);
  });

  it('exceção da pessoa prevalece sobre o perfil', () => {
    const sessao = {
      perfilAtivo: 'professor' as const,
      liberacoes: { professor: { liberar: ['financeiro:ver' as const], bloquear: [] } },
      excecoes: { liberar: ['checkin:encaixar' as const], bloquear: ['financeiro:ver' as const] },
    };
    const efetivas = permissoesEfetivas(sessao);
    expect(efetivas.has('financeiro:ver')).toBe(false);
    expect(efetivas.has('checkin:encaixar')).toBe(true);
  });
});

describe('areaInicial()', () => {
  it('leva cada perfil ao seu shell', () => {
    expect(areaInicial('aluno')).toBe('/');
    expect(areaInicial('professor')).toBe('/coach');
    expect(areaInicial('recepcao')).toBe('/front-desk');
    expect(areaInicial('dono')).toBe('/dashboard');
    expect(areaInicial('superadmin')).toBe('/admin');
  });
});
