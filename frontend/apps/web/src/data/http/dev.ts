import { FalhaApi, Sessao, ErroApi, type AjustesDaAcademia } from '@burpay/contracts';

type Corpo = {
  academia: string | null;
  celular?: string;
  codigo?: string;
  contaId?: string;
  perfilAtivo?: string;
  cadastro?: { nome: string; celular: string; email: string };
};

/** Fala com app/api/dev/sessao (só existe com a sessão simulada, ADR 0014). */
export async function chamarRotaDeSessaoDev(
  metodo: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  corpo: Corpo,
): Promise<Sessao | null> {
  const busca = corpo.academia ? `?academia=${encodeURIComponent(corpo.academia)}` : '';
  let resposta: Response;
  try {
    resposta = await fetch(`/api/dev/sessao${busca}`, {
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
        ? `/api/dev/ajustes?academia=${encodeURIComponent(academia)}`
        : '/api/dev/ajustes',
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
