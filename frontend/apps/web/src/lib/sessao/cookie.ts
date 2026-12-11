import { CookieSessao, NOME_COOKIE_SESSAO, type EnderecoAcademia } from '@burpay/contracts';

export { NOME_COOKIE_SESSAO };

const codificador = new TextEncoder();

function base64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64url(texto: string): Uint8Array {
  const b64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function chave(segredo: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    codificador.encode(segredo),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export function segredoDaSessao(): string {
  // Prévia publicada na Vercel sem a variável: a sessão é só simulada (fase 1).
  const segredo =
    process.env.SESSAO_SEGREDO_DEV ||
    (process.env.VERCEL === '1' ? `burpay-previa-${process.env.VERCEL_PROJECT_ID ?? ''}` : '');
  if (!segredo) throw new Error('Defina SESSAO_SEGREDO_DEV para a sessão simulada.');
  return segredo;
}

/** Serializa e assina o conteúdo do cookie: `<dados>.<assinatura>`. */
export async function assinarSessao(dados: CookieSessao, segredo: string): Promise<string> {
  const corpo = base64url(codificador.encode(JSON.stringify(CookieSessao.parse(dados))));
  const assinatura = await crypto.subtle.sign(
    'HMAC',
    await chave(segredo),
    codificador.encode(corpo),
  );
  return `${corpo}.${base64url(new Uint8Array(assinatura))}`;
}

/** Confere a assinatura e o formato. Devolve null se o cookie for inválido. */
export async function lerSessao(
  valor: string | undefined,
  segredo: string,
): Promise<CookieSessao | null> {
  if (!valor) return null;
  const [corpo, assinatura] = valor.split('.');
  if (!corpo || !assinatura) return null;
  try {
    const ok = await crypto.subtle.verify(
      'HMAC',
      await chave(segredo),
      deBase64url(assinatura) as BufferSource,
      codificador.encode(corpo),
    );
    if (!ok) return null;
    const json: unknown = JSON.parse(new TextDecoder().decode(deBase64url(corpo)));
    const resultado = CookieSessao.safeParse(json);
    return resultado.success ? resultado.data : null;
  } catch {
    return null;
  }
}

export interface OpcoesCookie {
  path: string;
  httpOnly: true;
  sameSite: 'lax';
  secure: boolean;
  maxAge: number;
}

/**
 * Escopo do cookie conforme o modo de endereço (ADR 0004):
 * subdomínio → só do host, Path=/; caminho → Path=/<slug>; plataforma (admin) → só do host.
 */
export function opcoesDoCookie(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'> | null,
  seguro: boolean,
): OpcoesCookie {
  return {
    path: endereco?.modo === 'caminho' ? `/${endereco.slug}` : '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: seguro,
    maxAge: 60 * 60 * 24 * 30,
  };
}
