/**
 * Conta criada no cadastro, na fase de mocks. O servidor do mock não guarda nada: o id da conta
 * carrega nome, celular e e-mail (e vai dentro do cookie assinado, que não se altera).
 * Na fase 2 o backend cria a conta e devolve um id opaco.
 */
export interface ContaNovaMock {
  nome: string;
  celular: string;
  email: string;
  meta?: number;
}

const PREFIXO = 'novo.';

function paraBase64url(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64url(texto: string): string {
  const b64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function idDaContaNova(conta: ContaNovaMock): string {
  return (
    PREFIXO + paraBase64url(JSON.stringify({ n: conta.nome, c: conta.celular, e: conta.email }))
  );
}

export function lerContaNova(contaId: string): ContaNovaMock | null {
  if (!contaId.startsWith(PREFIXO)) return null;
  try {
    const j = JSON.parse(deBase64url(contaId.slice(PREFIXO.length))) as {
      n: string;
      c: string;
      e: string;
    };
    return { nome: j.n, celular: j.c, email: j.e };
  } catch {
    return null;
  }
}

export function iniciaisDe(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? '';
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : '';
  return (primeira + ultima).toUpperCase() || '?';
}

export function corDaConta(id: string): 1 | 2 | 3 | 4 | 5 | 6 {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ((h % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
}
