import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Sessao } from '@burpay/contracts';
import { lerSessao, NOME_COOKIE_SESSAO, segredoDaSessao } from '@/lib/sessao/cookie';
import { servicos } from '../servicos';

/** Sessão da requisição atual, lida do cookie no servidor. */
export const sessaoDoServidor = cache(async (academiaId: string | null): Promise<Sessao | null> => {
  const valor = (await cookies()).get(NOME_COOKIE_SESSAO)?.value;
  const cookie = await lerSessao(valor, segredoDaSessao());
  if (!cookie || cookie.academiaId !== academiaId) return null;
  return servicos.sessao.montar(cookie);
});
