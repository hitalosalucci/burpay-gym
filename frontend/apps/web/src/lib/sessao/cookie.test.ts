import { describe, expect, it } from 'vitest';
import { assinarSessao, lerSessao, opcoesDoCookie } from './cookie';

const SEGREDO = 'segredo-de-teste';
const dados = { contaId: 'us-rafa', academiaId: 'ac-usina', perfilAtivo: 'aluno' as const };

describe('cookie da sessão simulada', () => {
  it('assina e lê de volta', async () => {
    const valor = await assinarSessao(dados, SEGREDO);
    expect(await lerSessao(valor, SEGREDO)).toEqual(dados);
  });

  it('recusa assinatura de outro segredo ou conteúdo adulterado', async () => {
    const valor = await assinarSessao(dados, SEGREDO);
    expect(await lerSessao(valor, 'outro')).toBeNull();
    const [, assinatura] = valor.split('.');
    const falso = btoa(JSON.stringify({ ...dados, perfilAtivo: 'dono' })).replace(/=+$/, '');
    expect(await lerSessao(`${falso}.${assinatura}`, SEGREDO)).toBeNull();
    expect(await lerSessao('lixo', SEGREDO)).toBeNull();
    expect(await lerSessao(undefined, SEGREDO)).toBeNull();
  });

  it('escopo por modo de endereço (ADR 0004)', () => {
    expect(opcoesDoCookie({ slug: 'usinabox', modo: 'subdominio' }, true)).toMatchObject({
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
    });
    expect(opcoesDoCookie({ slug: 'mare', modo: 'caminho' }, false).path).toBe('/mare');
    expect(opcoesDoCookie(null, true).path).toBe('/');
  });
});
