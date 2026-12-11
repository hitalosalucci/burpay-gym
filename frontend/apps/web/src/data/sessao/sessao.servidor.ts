import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Sessao } from '@burpay/contracts';
import { NOME_COOKIE_AJUSTES, sessaoComAjustes } from '@/lib/academia/ajustes';
import { lerSessao, NOME_COOKIE_SESSAO, segredoDaSessao } from '@/lib/sessao/cookie';
import { NOME_COOKIE_CONTAS, sessaoComPreferencias } from './preferencias.mock';
import { fonte, mockPermitido } from '../config';
import { servicos } from '../servicos';

/** Sessão da requisição atual, lida do cookie no servidor. */
export const sessaoDoServidor = cache(async (academiaId: string | null): Promise<Sessao | null> => {
  const potes = await cookies();
  const cookie = await lerSessao(potes.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
  if (!cookie || cookie.academiaId !== academiaId) return null;
  const sessao = await servicos.sessao.montar(cookie);
  if (fonte.academias !== 'mock' || !mockPermitido()) return sessao;
  return sessaoComPreferencias(
    sessaoComAjustes(sessao, potes.get(NOME_COOKIE_AJUSTES)?.value),
    potes.get(NOME_COOKIE_CONTAS)?.value,
  );
});
