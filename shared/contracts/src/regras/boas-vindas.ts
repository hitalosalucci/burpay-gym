import type { AberturaDaMarca } from '../academia';

/** Quanto a abertura fica na tela antes de seguir, em ms. */
export const DURACAO_DA_ABERTURA: Record<AberturaDaMarca['velocidade'], number> = {
  rapida: 1000,
  normal: 1800,
};

/** Com "reduzir movimento" ligado no aparelho, a abertura só aparece e some. */
export const DURACAO_DA_ABERTURA_SEM_MOVIMENTO = 500;

const capitalizar = (s: string) =>
  s ? s.charAt(0).toLocaleUpperCase('pt-BR') + s.slice(1).toLocaleLowerCase('pt-BR') : s;

/**
 * Opções prontas para "Como a gente te chama?": o apelido que a academia já usa,
 * o primeiro nome e o primeiro nome com a inicial do último. Sem repetição.
 */
export function sugestoesDeApelido(nome: string, apelido?: string): string[] {
  const partes = nome.trim().split(/\s+/).filter(Boolean).map(capitalizar);
  const primeiro = partes[0] ?? '';
  const ultimo = partes.length > 1 ? partes[partes.length - 1]! : '';
  const opcoes = [
    apelido?.trim(),
    primeiro,
    ultimo ? `${primeiro} ${ultimo.charAt(0)}.` : '',
  ].filter((o): o is string => Boolean(o && o.length >= 2 && o.length <= 16));
  const vistos = new Set<string>();
  return opcoes.filter((o) => {
    const chave = o.toLocaleLowerCase('pt-BR');
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
}
