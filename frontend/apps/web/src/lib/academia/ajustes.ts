import { AjustesDaAcademia, type EnderecoAcademia } from '@burpay/contracts';

/**
 * Ajustes do dono na fase de mocks: um cookie de desenvolvimento, lido no servidor para a marca
 * e as regras saírem certas já no HTML. Na fase 2, o backend guarda e este cookie some.
 */
export const NOME_COOKIE_AJUSTES = 'burpay_ajustes';

interface Gravado {
  academiaId: string;
  ajustes: AjustesDaAcademia;
}

export function codificarAjustes(academiaId: string, ajustes: AjustesDaAcademia): string {
  return Buffer.from(JSON.stringify({ academiaId, ajustes } satisfies Gravado)).toString(
    'base64url',
  );
}

/** Ajustes do cookie, só se forem da mesma academia e válidos. */
export function lerAjustes(
  valor: string | undefined,
  academiaId: string,
): AjustesDaAcademia | null {
  if (!valor) return null;
  try {
    const bruto = JSON.parse(Buffer.from(valor, 'base64url').toString('utf8')) as Partial<Gravado>;
    if (bruto.academiaId !== academiaId) return null;
    const r = AjustesDaAcademia.safeParse(bruto.ajustes);
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** Mesmo escopo do cookie da sessão: o host no subdomínio, o caminho no modo caminho. */
export function opcoesDoCookieDeAjustes(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'>,
  seguro: boolean,
) {
  return {
    path: endereco.modo === 'caminho' ? `/${endereco.slug}` : '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: seguro,
    maxAge: 60 * 60 * 24 * 30,
  };
}

/** A sessão leva as liberações que o dono ajustou no painel, para `pode()` valer na hora. */
export function sessaoComAjustes<S extends { academiaId: string | null }>(
  sessao: S | null,
  valor: string | undefined,
): S | null {
  if (!sessao?.academiaId) return sessao;
  const liberacoes = lerAjustes(valor, sessao.academiaId)?.liberacoes;
  return liberacoes ? { ...sessao, liberacoes } : sessao;
}
