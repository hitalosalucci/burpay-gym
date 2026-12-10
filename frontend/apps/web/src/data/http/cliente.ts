import { ErroApi, FalhaApi } from '@burpay/contracts';
import type { z } from 'zod';

/** Cliente HTTP da fase 2: fetch + validação Zod + FalhaApi (ADR 0011). */
export async function requisitar<T extends z.ZodType>(
  esquema: T,
  caminho: string,
  init?: RequestInit,
): Promise<z.infer<T>> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? '';
  let resposta: Response;
  try {
    resposta = await fetch(`${base}${caminho}`, {
      credentials: 'include',
      ...init,
      headers: { 'content-type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new FalhaApi('SEM_INTERNET');
  }
  const corpo: unknown = resposta.status === 204 ? null : await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const erro = ErroApi.safeParse(corpo);
    if (erro.success) throw new FalhaApi(erro.data.codigo, erro.data.mensagem, erro.data.detalhes);
    throw new FalhaApi('ERRO_INTERNO', `HTTP ${resposta.status}`);
  }
  return esquema.parse(corpo);
}
