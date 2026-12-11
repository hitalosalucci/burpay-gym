import { cache } from 'react';
import { cookies } from 'next/headers';
import { aplicarAjustes } from '@burpay/contracts';
import { lerAjustes, NOME_COOKIE_AJUSTES } from '@/lib/academia/ajustes';
import { fonte, mockPermitido } from '../config';
import { servicos } from '../servicos';

/**
 * Academia pelo slug, no servidor (marca, regras, modalidades). Com dados simulados, aplica os
 * ajustes que o dono fez no painel (cookie de desenvolvimento).
 */
export const academiaDoServidor = cache(async (slug: string) => {
  const academia = await servicos.academias.porSlug(slug);
  if (!academia || fonte.academias !== 'mock' || !mockPermitido()) return academia;
  const valor = (await cookies()).get(NOME_COOKIE_AJUSTES)?.value;
  return aplicarAjustes(academia, lerAjustes(valor, academia.id));
});
