import {
  PREFERENCIAS_PADRAO,
  type ExecucaoDaFicha,
  type Inscricao,
  type MotivoDeCancelamento,
  type PreferenciasDeAviso,
  type Recorde,
  type ResultadoDoWod,
} from '@burpay/contracts';
import { gravarStore, lerStore } from './infra.mock';
import { dadosIniciais, fixturesDa, type ContextoDoAluno } from './aluno.mock';

/**
 * O que a Fase 4 grava por aluno (treino, avisos, eventos, preferências), separado do estado da
 * agenda para não depender de dados antigos no localStorage.
 */
export interface ConteudoDoAluno {
  resultados: ResultadoDoWod[];
  recordes: Recorde[];
  lidos: string[];
  confirmados: Record<string, string>;
  inscricoes: Inscricao[];
  preferencias: PreferenciasDeAviso;
  execucao: ExecucaoDaFicha | null;
  cancelamentos: { motivo: MotivoDeCancelamento; em: string }[];
}

const chave = (contaId: string) => `conteudo:${contaId}`;

function inicial(ctx: ContextoDoAluno): ConteudoDoAluno {
  const d = dadosIniciais(ctx.academia, ctx.contaId);
  return {
    resultados: [],
    recordes: d?.recordes ?? [],
    lidos: fixturesDa(ctx.academia)
      .listaDeAvisos.filter((a) => a.lido)
      .map((a) => a.id),
    confirmados: {},
    inscricoes: d?.inscricoes ?? [],
    preferencias: PREFERENCIAS_PADRAO,
    execucao: null,
    cancelamentos: [],
  };
}

export function lerConteudo(ctx: ContextoDoAluno): ConteudoDoAluno {
  const base = inicial(ctx);
  const lido = lerStore<Partial<ConteudoDoAluno>>(
    ctx.academia.endereco.slug,
    chave(ctx.contaId),
    () => base,
  );
  return { ...base, ...lido };
}

export function mudarConteudo(
  ctx: ContextoDoAluno,
  mudar: (c: ConteudoDoAluno) => ConteudoDoAluno,
): ConteudoDoAluno {
  const novo = mudar(lerConteudo(ctx));
  gravarStore(ctx.academia.endereco.slug, chave(ctx.contaId), novo);
  return novo;
}

/** Id curto e estável o bastante para o mock. */
export const novoId = (prefixo: string) =>
  `${prefixo}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000).toString(36)}`;
