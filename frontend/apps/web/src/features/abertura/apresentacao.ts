import { aberturaDaMarca, type Marca } from '@burpay/contracts';
import { DURACAO_DA_ABERTURA, DURACAO_DA_ABERTURA_SEM_MOVIMENTO } from '@burpay/contracts/regras';
import { calcularAbertura } from '@burpay/tokens';
import type { TelaDeAberturaProps } from '@burpay/ui';

/** Props da `TelaDeAbertura` a partir da marca publicada (ou do rascunho, na prévia). */
export function propsDaAbertura(
  marca: Marca,
  semMovimento = false,
): Omit<TelaDeAberturaProps, 'assentada' | 'children' | 'modo' | 'className'> {
  const a = aberturaDaMarca(marca);
  const cores = calcularAbertura(a.fundo, marca.corPrincipal);
  return {
    nome: marca.nome,
    sigla: marca.sigla,
    frase: marca.frase,
    animacao: a.animacao,
    mostrarNome: a.mostrarNome,
    logoUrl: a.logo.tipo === 'imagem' ? a.logo.url : undefined,
    fundo: cores.fundo,
    tinta: cores.tinta,
    duracaoMs: semMovimento ? DURACAO_DA_ABERTURA_SEM_MOVIMENTO : DURACAO_DA_ABERTURA[a.velocidade],
  };
}

/** Chave da sessão do navegador: a abertura aparece uma vez por vez que o app abre. */
export const chaveDaAbertura = (slug: string) => `burpay:abertura:${slug}`;

/** Roda antes da pintura: se a abertura já foi vista nesta aba, nem chega a aparecer. */
export const scriptDaAbertura = (slug: string) =>
  `try{if(sessionStorage.getItem(${JSON.stringify(chaveDaAbertura(slug))}))document.documentElement.setAttribute('data-abertura-vista','')}catch(e){}`;
