import { FalhaApi, Sessao, ErroApi, type AjustesDaAcademia } from '@burpay/contracts';

type Corpo = {
  academia: string | null;
  celular?: string;
  codigo?: string;
  contaId?: string;
  perfilAtivo?: string;
  cadastro?: { nome: string; celular: string; email: string };
  apelido?: string;
  boasVindas?: 'pendente' | 'feita';
};

/**
 * Prefixo das rotas de desenvolvimento. No modo caminho, os cookies da academia valem só em
 * `/<slug>`: a chamada vai para `/<slug>/api/...` e o proxy reescreve para `/api/...`.
 */
export function baseDaApiDev(academia: string | null): string {
  if (!academia || typeof window === 'undefined') return '';
  const p = window.location.pathname;
  return p === `/${academia}` || p.startsWith(`/${academia}/`) ? `/${academia}` : '';
}

/** Fala com app/api/dev/sessao (só existe com a sessão simulada, ADR 0014). */
export async function chamarRotaDeSessaoDev(
  metodo: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  corpo: Corpo,
): Promise<Sessao | null> {
  const busca = corpo.academia ? `?academia=${encodeURIComponent(corpo.academia)}` : '';
  let resposta: Response;
  try {
    resposta = await fetch(`${baseDaApiDev(corpo.academia)}/api/dev/sessao${busca}`, {
      method: metodo,
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      ...(metodo === 'GET' || metodo === 'DELETE' ? {} : { body: JSON.stringify(corpo) }),
    });
  } catch {
    throw new FalhaApi('SEM_INTERNET');
  }
  const json: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const erro = ErroApi.safeParse(json);
    throw new FalhaApi(erro.success ? erro.data.codigo : 'ERRO_INTERNO');
  }
  return json === null ? null : Sessao.parse(json);
}

/** Fala com app/api/dev/ajustes: marca, regras, permissões e dias fechados da academia simulada. */
export async function gravarAjustesDev(
  academia: string,
  ajustes: AjustesDaAcademia | null,
): Promise<void> {
  let resposta: Response;
  try {
    resposta = await fetch(
      ajustes === null
        ? `${baseDaApiDev(academia)}/api/dev/ajustes?academia=${encodeURIComponent(academia)}`
        : `${baseDaApiDev(academia)}/api/dev/ajustes`,
      {
        method: ajustes === null ? 'DELETE' : 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        ...(ajustes === null ? {} : { body: JSON.stringify({ academia, ajustes }) }),
      },
    );
  } catch {
    throw new FalhaApi('SEM_INTERNET');
  }
  if (!resposta.ok) throw new FalhaApi('ERRO_INTERNO');
}

/** Fala com app/api/dev/arquivos: guarda um arquivo enviado no painel e devolve o endereço. */
export async function enviarArquivoDev(arquivo: Blob): Promise<{ url: string }> {
  let resposta: Response;
  try {
    resposta = await fetch('/api/dev/arquivos', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': arquivo.type },
      body: arquivo,
    });
  } catch {
    throw new FalhaApi('SEM_INTERNET');
  }
  const json: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const erro = ErroApi.safeParse(json);
    throw new FalhaApi(
      erro.success ? erro.data.codigo : 'ERRO_INTERNO',
      erro.success ? erro.data.mensagem : undefined,
    );
  }
  const url = (json as { url?: unknown } | null)?.url;
  if (typeof url !== 'string') throw new FalhaApi('ERRO_INTERNO');
  return { url };
}
