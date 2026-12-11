import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { AjustesDaAcademia, type ErroApi } from '@burpay/contracts';
import { fonte, mockPermitido } from '@/data/config';
import { servicos } from '@/data/servicos';
import {
  codificarAjustes,
  lerAjustes,
  NOME_COOKIE_AJUSTES,
  opcoesDoCookieDeAjustes,
} from '@/lib/academia/ajustes';

/**
 * Ajustes do dono na fase de mocks (marca, regras, permissões, dias fechados). Só existe com a
 * academia simulada e fora de produção. POST soma ao que já foi ajustado; DELETE volta ao padrão.
 */
const Pedido = z.object({ academia: z.string(), ajustes: AjustesDaAcademia });

const erro = (codigo: ErroApi['codigo'], status: number) =>
  NextResponse.json({ codigo, mensagem: codigo } satisfies ErroApi, { status });

const disponivel = () => fonte.academias === 'mock' && mockPermitido();
const seguro = (req: NextRequest) => req.nextUrl.protocol === 'https:';

export async function POST(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success) return erro('DADOS_INVALIDOS', 400);
  const academia = await servicos.academias.porSlug(pedido.data.academia);
  if (!academia) return erro('NAO_ENCONTRADO', 404);
  const antes = lerAjustes(req.cookies.get(NOME_COOKIE_AJUSTES)?.value, academia.id) ?? {};
  const ajustes = { ...antes, ...pedido.data.ajustes };
  const resposta = NextResponse.json(ajustes);
  resposta.cookies.set(
    NOME_COOKIE_AJUSTES,
    codificarAjustes(academia.id, ajustes),
    opcoesDoCookieDeAjustes(academia.endereco, seguro(req)),
  );
  return resposta;
}

export async function DELETE(req: NextRequest) {
  if (!disponivel()) return erro('NAO_ENCONTRADO', 404);
  const academia = await servicos.academias.porSlug(req.nextUrl.searchParams.get('academia') ?? '');
  const resposta = new NextResponse(null, { status: 204 });
  if (academia) {
    resposta.cookies.set(NOME_COOKIE_AJUSTES, '', {
      ...opcoesDoCookieDeAjustes(academia.endereco, seguro(req)),
      maxAge: 0,
    });
  }
  return resposta;
}
