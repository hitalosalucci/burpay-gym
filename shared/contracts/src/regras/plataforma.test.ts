import { describe, expect, it } from 'vitest';
import { NovaAcademia } from '../plataforma';
import { cnpjValido } from './documentos';
import {
  alertaDaAcademia,
  conflitosDeEndereco,
  etapaDoAtraso,
  sugerirCodigo,
  sugerirSlug,
  usoCaindo,
} from './plataforma';

describe('cnpjValido', () => {
  it('aceita CNPJ com dígitos certos, com ou sem máscara', () => {
    expect(cnpjValido('11.222.333/0001-81')).toBe(true);
    expect(cnpjValido('11222333000181')).toBe(true);
  });
  it('recusa dígito errado, tamanho errado e repetidos', () => {
    expect(cnpjValido('11.222.333/0001-80')).toBe(false);
    expect(cnpjValido('1122233300018')).toBe(false);
    expect(cnpjValido('00000000000000')).toBe(false);
  });
});

describe('etapaDoAtraso', () => {
  it('sem atraso não há etapa', () => expect(etapaDoAtraso(0)).toBeNull());
  it('segue D+1, D+7, D+15 e D+30', () => {
    expect(etapaDoAtraso(1)?.id).toBe('aviso');
    expect(etapaDoAtraso(6)?.id).toBe('aviso');
    expect(etapaDoAtraso(7)?.id).toBe('faixa');
    expect(etapaDoAtraso(12)?.id).toBe('faixa');
    expect(etapaDoAtraso(15)?.id).toBe('so-leitura');
    expect(etapaDoAtraso(45)?.id).toBe('conversa');
  });
});

describe('sugestões de endereço', () => {
  it('slug sem acento nem espaço', () => {
    expect(sugerirSlug('Academia Maré')).toBe('academiamare');
    expect(sugerirSlug('Studio Tração')).toBe('studiotracao');
  });
  it('slug reservado ganha sufixo', () => expect(sugerirSlug('Admin')).toBe('admin-box'));
  it('código pula palavras genéricas', () => {
    expect(sugerirCodigo('Studio Tração')).toBe('TRACAO');
    expect(sugerirCodigo('Usina Box')).toBe('USINA');
    expect(sugerirCodigo('Forja Barbell Club')).toBe('FORJA');
    expect(sugerirCodigo('Box CrossFit')).toBe('BOXCROSS');
  });
});

describe('conflitosDeEndereco', () => {
  const existentes = [{ slug: 'usinabox', codigo: 'USINA' }];
  it('acusa slug e código em uso, sem diferenciar caixa', () => {
    expect(conflitosDeEndereco({ slug: 'usinabox', codigo: 'usina' }, existentes)).toEqual({
      slug: 'Esse endereço já está em uso.',
      codigo: 'Esse código já está em uso.',
    });
  });
  it('acusa slug reservado', () =>
    expect(conflitosDeEndereco({ slug: 'admin', codigo: 'NOVO' }, existentes).slug).toBeDefined());
  it('livre não tem conflito', () =>
    expect(conflitosDeEndereco({ slug: 'tracao', codigo: 'TRACAO' }, existentes)).toEqual({}));
});

describe('alertas da academia', () => {
  const base = {
    situacao: 'ativa' as const,
    diasDeAtraso: 0,
    checkinsPorSemana: [60, 62, 64, 63, 66, 68, 70, 69],
    mercadoPago: 'conectado' as const,
  };
  it('uso caindo quando as 4 últimas semanas caem 20% ou mais', () => {
    expect(usoCaindo([40, 38, 35, 30, 28, 24, 22, 20])).toBe(true);
    expect(usoCaindo(base.checkinsPorSemana)).toBe(false);
    expect(usoCaindo([0, 0, 0, 0, 0, 0, 10, 22])).toBe(false);
  });
  it('fatura atrasada vem antes de uso caindo', () => {
    expect(
      alertaDaAcademia({
        ...base,
        diasDeAtraso: 12,
        checkinsPorSemana: [40, 38, 35, 30, 28, 24, 22, 20],
      }),
    ).toBe('fatura-atrasada');
  });
  it('implantação não acusa Mercado Pago pendente', () => {
    expect(
      alertaDaAcademia({ ...base, situacao: 'implantacao', mercadoPago: 'pendente' }),
    ).toBeNull();
    expect(alertaDaAcademia({ ...base, mercadoPago: 'pendente' })).toBe('sem-mercado-pago');
  });
  it('em dia e crescendo não pede atenção', () => expect(alertaDaAcademia(base)).toBeNull());
});

describe('NovaAcademia', () => {
  const valida = {
    razaoSocial: 'Studio Tração Treinamento Funcional LTDA',
    cnpj: '11.222.333/0001-81',
    nome: 'Studio Tração',
    donoNome: 'Paula Andrade',
    donoEmail: 'paula@studiotracao.com.br',
    tipo: 'estudio',
    unidade: 'Batel',
    cidade: 'Curitiba',
    slug: 'studiotracao',
    modo: 'subdominio',
    codigo: 'tracao',
    faixa: 'A',
    corPrincipal: '#2F6FE4',
  } as const;
  it('aceita e normaliza CNPJ e código', () => {
    const r = NovaAcademia.parse(valida);
    expect(r.cnpj).toBe('11222333000181');
    expect(r.codigo).toBe('TRACAO');
  });
  it('recusa CNPJ inválido, slug reservado e dono sem sobrenome', () => {
    const r = NovaAcademia.safeParse({
      ...valida,
      cnpj: '11222333000180',
      slug: 'admin',
      donoNome: 'Paula',
    });
    expect(r.success).toBe(false);
    const campos = r.error!.issues.map((i) => i.path[0]);
    expect(campos).toEqual(expect.arrayContaining(['cnpj', 'slug', 'donoNome']));
  });
});
