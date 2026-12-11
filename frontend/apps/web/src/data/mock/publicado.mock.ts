import type {
  Academia,
  EdicaoDeWod,
  FichaCompleta,
  TreinoDoDia,
  WodDoDia,
} from '@burpay/contracts';
import { publicacaoDoWod } from '@burpay/contracts/regras';
import { fixturesPorAcademia, montarWod, resumos } from '@burpay/mocks';
import { agora } from '../relogio';
import { gravarStore, lerStore } from './infra.mock';

/**
 * O que a equipe publica e o aluno vê: WODs editados no app e fichas montadas pelo professor.
 * Gravado por academia, em `equipe:wods` e `equipe:fichas`.
 */
export interface WodGravado {
  edicao: EdicaoDeWod;
  salvoEm: string;
}

export interface FichasGravadas {
  objetivo: string;
  semanas: number;
  fichas: FichaCompleta[];
  /** Versão que o aluno vê (a última publicada). */
  publicadas: FichaCompleta[] | null;
  publicadaEm: string | null;
  rascunhoEm: string | null;
}

/** Hora em que o WOD sai para os alunos (padrão do PRD: véspera às 20:00). */
export const HORA_DO_WOD = '20:00';

const chaveDoWod = (dia: string, modalidadeId: string) => `${dia}|${modalidadeId}`;

function fx(academia: Academia) {
  const f = fixturesPorAcademia[academia.id];
  if (!f) throw new Error(`Sem fixtures para ${academia.id}`);
  return f;
}

export function lerWodsGravados(academia: Academia): Record<string, WodGravado> {
  return lerStore(academia.endereco.slug, 'equipe:wods', () => ({}));
}

export function gravarWod(academia: Academia, edicao: EdicaoDeWod): WodGravado {
  const todos = lerWodsGravados(academia);
  const gravado = { edicao, salvoEm: agora().toISOString() };
  gravarStore(academia.endereco.slug, 'equipe:wods', {
    ...todos,
    [chaveDoWod(edicao.data, edicao.modalidadeId)]: gravado,
  });
  return gravado;
}

const linhas = (texto: string) =>
  texto
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Monta o WOD que o aluno vê a partir do que o professor escreveu. */
export function wodDaEdicao(e: EdicaoDeWod): WodDoDia {
  return montarWod({
    data: e.data,
    modalidadeId: e.modalidadeId,
    formato: e.formato.toUpperCase(),
    esquema: e.esquema,
    aquecimento: e.aquecimento,
    ...(e.forca.trim() ? { forca: { texto: e.forca } } : {}),
    versoes: {
      rx: linhas(e.versoes.rx),
      scaled: linhas(e.versoes.scaled),
      iniciante: linhas(e.versoes.iniciante),
    },
    resultado: { tipo: e.resultado, capMin: e.capMin, totalReps: null, movimentoDeCarga: null },
  });
}

/** WOD do dia e tipo de aula: o editado pela equipe (se publicado) ou o de exemplo. */
export function wodDe(academia: Academia, dia: string, modalidadeId: string): WodDoDia | null {
  const g = lerWodsGravados(academia)[chaveDoWod(dia, modalidadeId)];
  if (g) return g.edicao.publicar ? wodDaEdicao(g.edicao) : null;
  return fx(academia).wods.find((w) => w.data === dia && w.modalidadeId === modalidadeId) ?? null;
}

/** Todos os WODs de um dia que o aluno pode ver. */
export function wodsDoDia(academia: Academia, dia: string): WodDoDia[] {
  const gravados = lerWodsGravados(academia);
  const doFixture = fx(academia).wods.filter((w) => w.data === dia);
  const modalidades = new Set([
    ...doFixture.map((w) => w.modalidadeId),
    ...Object.values(gravados)
      .filter((g) => g.edicao.data === dia)
      .map((g) => g.edicao.modalidadeId),
  ]);
  return [...modalidades]
    .map((m) => wodDe(academia, dia, m))
    .filter((w): w is WodDoDia => !!w && agora() >= publicacaoDoWod(dia, HORA_DO_WOD));
}

export function resumoDoDia(academia: Academia, dia: string): TreinoDoDia | null {
  return resumos(wodsDoDia(academia, dia))[0] ?? null;
}

export function lerFichasGravadas(academia: Academia): Record<string, FichasGravadas> {
  return lerStore(academia.endereco.slug, 'equipe:fichas', () => ({}));
}

export function gravarFichas(academia: Academia, contaId: string, f: FichasGravadas): void {
  gravarStore(academia.endereco.slug, 'equipe:fichas', {
    ...lerFichasGravadas(academia),
    [contaId]: f,
  });
}

/** Fichas publicadas para o aluno (as de exemplo, se a equipe ainda não mexeu). */
export function fichasPublicadas(academia: Academia, contaId: string): FichaCompleta[] | null {
  const g = lerFichasGravadas(academia)[contaId];
  if (g) return g.publicadas;
  return fx(academia).equipe.fichas[contaId]?.fichas ?? null;
}
