import { describe, expect, it } from 'vitest';
import { Academia, ContaPlataforma, Usuario } from '@burpay/contracts';
import { academias, pessoas, superadmins } from './index';
import { AGORA_PADRAO, agora, avancarRelogio, zerarRelogio } from './relogio';

describe('fixtures seguem o contrato', () => {
  it.each(academias.map((a) => [a.marca.nome, a] as const))('%s', (_, a) => {
    expect(() => Academia.parse(a)).not.toThrow();
  });

  it('pessoas e super-admin', () => {
    for (const p of pessoas) expect(() => Usuario.parse(p), p.id).not.toThrow();
    for (const s of superadmins) expect(() => ContaPlataforma.parse(s)).not.toThrow();
  });

  it('cada academia tem aluno, aluno novo, professor, recepção e dono', () => {
    for (const a of academias) {
      const daAcademia = pessoas.filter((p) => p.academiaId === a.id);
      expect(daAcademia.filter((p) => p.perfis.includes('aluno')).length).toBeGreaterThanOrEqual(2);
      for (const perfil of ['professor', 'recepcao', 'dono'] as const) {
        expect(
          daAcademia.some((p) => p.perfis.includes(perfil)),
          `${a.id} ${perfil}`,
        ).toBe(true);
      }
    }
  });

  it('e-mail e celular são únicos dentro da academia', () => {
    for (const a of academias) {
      const daAcademia = pessoas.filter((p) => p.academiaId === a.id);
      expect(new Set(daAcademia.map((p) => p.email)).size).toBe(daAcademia.length);
      expect(new Set(daAcademia.map((p) => p.celular)).size).toBe(daAcademia.length);
    }
  });

  it('slugs e códigos não se repetem', () => {
    expect(new Set(academias.map((a) => a.endereco.slug)).size).toBe(academias.length);
    expect(new Set(academias.map((a) => a.endereco.codigo)).size).toBe(academias.length);
  });
});

describe('relógio simulado', () => {
  it('começa na quarta, 09/12/2026, 16:50 e avança', () => {
    zerarRelogio();
    expect(agora().toISOString()).toBe(new Date(AGORA_PADRAO).toISOString());
    avancarRelogio(60 * 60 * 1000);
    expect(agora().getTime() - Date.parse(AGORA_PADRAO)).toBe(3600000);
    zerarRelogio();
  });
});
