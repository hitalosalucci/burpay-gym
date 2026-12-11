import { z } from 'zod';
import { Apelido, type EnderecoAcademia, type Sessao } from '@burpay/contracts';
import { lerContaNova } from '../mock/conta-nova.mock';

/**
 * Como cada conta quer ser chamada e se já passou pelas boas-vindas, na fase de mocks:
 * um cookie de desenvolvimento lido no servidor, como o de ajustes. Na fase 2 é do backend.
 */
export const NOME_COOKIE_CONTAS = 'burpay_contas';

const DaConta = z.object({
  apelido: Apelido.optional(),
  boasVindas: z.enum(['pendente', 'feita']),
});
export type PreferenciasDaConta = z.infer<typeof DaConta>;

const Gravado = z.object({
  academiaId: z.string(),
  contas: z.record(z.string(), DaConta),
});
type Gravado = z.infer<typeof Gravado>;

export function lerPreferenciasDasContas(
  valor: string | undefined,
  academiaId: string,
): Gravado['contas'] {
  if (!valor) return {};
  try {
    const r = Gravado.safeParse(JSON.parse(Buffer.from(valor, 'base64url').toString('utf8')));
    return r.success && r.data.academiaId === academiaId ? r.data.contas : {};
  } catch {
    return {};
  }
}

export function codificarPreferenciasDasContas(
  academiaId: string,
  contas: Gravado['contas'],
): string {
  return Buffer.from(JSON.stringify({ academiaId, contas } satisfies Gravado)).toString(
    'base64url',
  );
}

/** Mesmo escopo dos outros cookies da academia; dura um ano (é do aparelho, como o tema). */
export function opcoesDoCookieDasContas(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'>,
  seguro: boolean,
) {
  return {
    path: endereco.modo === 'caminho' ? `/${endereco.slug}` : '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: seguro,
    maxAge: 60 * 60 * 24 * 365,
  };
}

/**
 * A sessão com o apelido escolhido e as boas-vindas pendentes. Conta criada no cadastro
 * começa pendente; as contas de exemplo já usam o app.
 */
export function sessaoComPreferencias<S extends Sessao>(
  sessao: S | null,
  valor: string | undefined,
): S | null {
  if (!sessao?.academiaId) return sessao;
  const p = lerPreferenciasDasContas(valor, sessao.academiaId)[sessao.contaId];
  const pendente = p ? p.boasVindas === 'pendente' : lerContaNova(sessao.contaId) !== null;
  return {
    ...sessao,
    apelido: p?.apelido ?? sessao.apelido,
    boasVindasPendente: pendente,
  };
}
