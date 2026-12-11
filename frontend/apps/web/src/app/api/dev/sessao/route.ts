import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { Apelido, Perfil, type CookieSessao, type ErroApi } from '@burpay/contracts';
import { fonte, mockPermitido } from '@/data/config';
import { servicos } from '@/data/servicos';
import { NOME_COOKIE_AJUSTES, sessaoComAjustes } from '@/lib/academia/ajustes';
import { idDaContaNova } from '@/data/mock/conta-nova.mock';
import {
  CODIGO_LOGIN_MOCK,
  contaPorCelular,
  contaPorId,
  montarSessaoMock,
  superadminPorEmail,
} from '@/data/sessao/sessao.mock';
import {
  codificarPreferenciasDasContas,
  lerPreferenciasDasContas,
  NOME_COOKIE_CONTAS,
  opcoesDoCookieDasContas,
  sessaoComPreferencias,
} from '@/data/sessao/preferencias.mock';
import {
  assinarSessao,
  lerSessao,
  NOME_COOKIE_SESSAO,
  opcoesDoCookie,
  segredoDaSessao,
} from '@/lib/sessao/cookie';

/**
 * Sessão simulada (ADR 0014). Só existe com NEXT_PUBLIC_DADOS_SESSAO=mock e fora de produção
 * (ou com PERMITIR_MOCK_EM_PRODUCAO=1 em prévias).
 */
const Pedido = z.object({
  academia: z.string().nullable(),
  celular: z.string().optional(),
  codigo: z.string().optional(),
  contaId: z.string().optional(),
  perfilAtivo: Perfil.optional(),
  /** Criar conta no cadastro (passos 1 e 2). */
  cadastro: z.object({ nome: z.string(), celular: z.string(), email: z.string() }).optional(),
  /** Boas-vindas do aluno: como quer ser chamado, ou voltar a pedir (barra de desenvolvimento). */
  apelido: Apelido.optional(),
  boasVindas: z.enum(['pendente', 'feita']).optional(),
});

const erro = (codigo: ErroApi['codigo'], status: number) =>
  NextResponse.json({ codigo, mensagem: codigo } satisfies ErroApi, { status });

function disponivel() {
  return fonte.sessao === 'mock' && mockPermitido();
}

async function contexto(slug: string | null) {
  if (slug === null) return { academia: null, academiaId: null } as const;
  const academia = await servicos.academias.porSlug(slug);
  return academia ? ({ academia, academiaId: academia.id } as const) : null;
}

const seguro = (req: NextRequest) => req.nextUrl.protocol === 'https:';

/** Sessão com o que vive nos cookies de desenvolvimento: liberações e preferências da conta. */
const completar = (req: NextRequest, sessao: ReturnType<typeof montarSessaoMock>) =>
  sessaoComPreferencias(
    sessaoComAjustes(sessao, req.cookies.get(NOME_COOKIE_AJUSTES)?.value),
    req.cookies.get(NOME_COOKIE_CONTAS)?.value,
  );

async function gravar(req: NextRequest, slug: string | null, dados: CookieSessao) {
  const ctx = await contexto(slug);
  const sessao = completar(req, montarSessaoMock(dados));
  if (!ctx || !sessao) return erro('SESSAO_EXPIRADA', 401);
  const resposta = NextResponse.json(sessao);
  resposta.cookies.set(
    NOME_COOKIE_SESSAO,
    await assinarSessao(dados, segredoDaSessao()),
    opcoesDoCookie(ctx.academia?.endereco ?? null, seguro(req)),
  );
  return resposta;
}

async function atual(req: NextRequest, slug: string | null) {
  const ctx = await contexto(slug);
  if (!ctx) return null;
  const cookie = await lerSessao(req.cookies.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
  if (!cookie || cookie.academiaId !== ctx.academiaId) return null;
  return cookie;
}

const slugDaBusca = (req: NextRequest) => req.nextUrl.searchParams.get('academia');

export async function GET(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const cookie = await atual(req, slugDaBusca(req));
  return NextResponse.json(cookie ? completar(req, montarSessaoMock(cookie)) : null);
}

/** Boas-vindas: grava como o aluno quer ser chamado (ou volta a pedir, na barra de dev). */
export async function PUT(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success || !pedido.data.boasVindas) return erro('DADOS_INVALIDOS', 400);
  const ctx = await contexto(pedido.data.academia);
  const cookie = await atual(req, pedido.data.academia);
  if (!ctx?.academia || !cookie) return erro('SESSAO_EXPIRADA', 401);
  const contas = lerPreferenciasDasContas(
    req.cookies.get(NOME_COOKIE_CONTAS)?.value,
    ctx.academia.id,
  );
  const antes = contas[cookie.contaId];
  contas[cookie.contaId] = {
    boasVindas: pedido.data.boasVindas,
    apelido: pedido.data.apelido ?? antes?.apelido,
  };
  const valor = codificarPreferenciasDasContas(ctx.academia.id, contas);
  const sessao = sessaoComPreferencias(
    sessaoComAjustes(montarSessaoMock(cookie), req.cookies.get(NOME_COOKIE_AJUSTES)?.value),
    valor,
  );
  if (!sessao) return erro('SESSAO_EXPIRADA', 401);
  const resposta = NextResponse.json(sessao);
  resposta.cookies.set(
    NOME_COOKIE_CONTAS,
    valor,
    opcoesDoCookieDasContas(ctx.academia.endereco, seguro(req)),
  );
  return resposta;
}

/** Entrar: por celular + código (tela Entrar) ou direto por conta (barra de desenvolvimento). */
export async function POST(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success) return erro('ERRO_INTERNO', 400);
  const { academia: slug, celular, codigo, contaId } = pedido.data;
  const ctx = await contexto(slug);
  if (!ctx) return erro('NAO_ENCONTRADO', 404);

  if (pedido.data.cadastro) {
    if (codigo !== CODIGO_LOGIN_MOCK || ctx.academiaId === null)
      return erro('CODIGO_INVALIDO', 400);
    const { nome, celular: cel, email } = pedido.data.cadastro;
    if (contaPorCelular(ctx.academiaId, cel)) return erro('CELULAR_JA_CADASTRADO', 409);
    const novaId = idDaContaNova({ nome, celular: cel.replace(/\D/g, ''), email });
    return gravar(req, slug, { contaId: novaId, academiaId: ctx.academiaId, perfilAtivo: 'aluno' });
  }

  let conta;
  if (contaId) {
    conta = contaPorId(ctx.academiaId, contaId);
  } else {
    if (codigo !== CODIGO_LOGIN_MOCK || !celular) return erro('CODIGO_INVALIDO', 400);
    conta =
      ctx.academiaId === null
        ? superadminPorEmail(celular)
        : contaPorCelular(ctx.academiaId, celular);
  }
  if (!conta) return erro('CODIGO_INVALIDO', 400);
  const perfilAtivo =
    pedido.data.perfilAtivo && (conta.perfis as string[]).includes(pedido.data.perfilAtivo)
      ? pedido.data.perfilAtivo
      : conta.perfis[0]!;
  return gravar(req, slug, { contaId: conta.id, academiaId: ctx.academiaId, perfilAtivo });
}

/** Trocar de perfil dentro da mesma conta. */
export async function PATCH(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success || !pedido.data.perfilAtivo) return erro('ERRO_INTERNO', 400);
  const cookie = await atual(req, pedido.data.academia);
  if (!cookie) return erro('SESSAO_EXPIRADA', 401);
  const conta = contaPorId(cookie.academiaId, cookie.contaId);
  if (!conta || !(conta.perfis as string[]).includes(pedido.data.perfilAtivo)) {
    return erro('SEM_PERMISSAO', 403);
  }
  return gravar(req, pedido.data.academia, { ...cookie, perfilAtivo: pedido.data.perfilAtivo });
}

export async function DELETE(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const ctx = await contexto(slugDaBusca(req));
  const resposta = new NextResponse(null, { status: 204 });
  resposta.cookies.set(NOME_COOKIE_SESSAO, '', {
    ...opcoesDoCookie(ctx?.academia?.endereco ?? null, seguro(req)),
    maxAge: 0,
  });
  return resposta;
}
