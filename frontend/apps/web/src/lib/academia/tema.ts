import { calcularMarca, type EntradaMarca } from '@burpay/tokens';
import type { EnderecoAcademia, Tema } from '@burpay/contracts';

/**
 * Tema escolhido pelo aluno neste aparelho. Sem escolha, vale o tema da academia (ADR 0022).
 * Cookie comum (não httpOnly): o servidor lê para o HTML já sair no tema certo.
 */
export const NOME_COOKIE_TEMA = 'burpay_tema';

export function lerTemaEscolhido(valor: string | undefined): Tema | null {
  return valor === 'claro' || valor === 'escuro' ? valor : null;
}

/** Grava (ou apaga, com null) a escolha, no escopo da academia: host ou /<slug>. */
export function gravarTemaEscolhido(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'>,
  tema: Tema | null,
): void {
  const caminho = endereco.modo === 'caminho' ? `/${endereco.slug}` : '/';
  const validade = tema ? `max-age=${60 * 60 * 24 * 365}` : 'max-age=0';
  document.cookie = `${NOME_COOKIE_TEMA}=${tema ?? ''}; path=${caminho}; ${validade}; samesite=lax`;
}

/** Troca o tema na página aberta, sem recarregar: atributo e variáveis do <html>. */
export function aplicarTema(marca: EntradaMarca, tema: Tema): void {
  const m = calcularMarca({ ...marca, tema });
  const html = document.documentElement;
  html.dataset.theme = m.tema;
  for (const [k, v] of Object.entries(m.variaveis)) html.style.setProperty(k, v);
}
