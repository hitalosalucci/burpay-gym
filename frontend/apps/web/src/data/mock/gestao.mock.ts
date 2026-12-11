import type {
  Academia,
  AreaDoHistorico,
  Aviso,
  Evento,
  FormatoDoAviso,
  FormularioCadastro,
  MudancaNoHistorico,
  Plano,
  PublicoDoAviso,
  RegrasDaRede,
  Unidade,
  MembroDaEquipe,
} from '@burpay/contracts';
import { fixturesPorAcademia, type HorarioDaGrade } from '@burpay/mocks';
import { agora } from '../relogio';
import { gravarStore, lerStore } from './infra.mock';

/**
 * O que o dono muda no painel e fica no navegador (o resto vai no cookie de ajustes):
 * planos, grade, avisos, eventos, formulário, rede e histórico. Os serviços do aluno leem daqui,
 * então o que o dono publica aparece no app do aluno.
 */
export interface AvisoPublicado {
  aviso: Omit<Aviso, 'lido' | 'confirmadoEm'>;
  formatos: FormatoDoAviso[];
  publico: PublicoDoAviso;
  total: number;
  autor: string;
  ate: string | null;
}

export interface AulaCancelada {
  id: string;
  data: string;
  horas: string[];
  motivo: string;
}

export interface DadosDaGestaoNoMock {
  planos: { editados: Record<string, Plano>; novos: Plano[] };
  grade: {
    /** Mudança numa aula da grade fixa, por "dia-da-semana hora" (1 = segunda). */
    alteradas: Record<string, { coachId: string | null; capacidade: number }>;
    novas: HorarioDaGrade[];
    canceladas: AulaCancelada[];
  };
  avisos: AvisoPublicado[];
  lembretes: Record<string, string>;
  eventos: Omit<Evento, 'minhaInscricao'>[];
  formulario: FormularioCadastro | null;
  rede: { regras: RegrasDaRede | null; novas: Unidade[] };
  pixReenviados: Record<string, string>;
  /** Convites para a equipe (professor ou recepção). */
  equipe: MembroDaEquipe[];
  historico: MudancaNoHistorico[];
}

const CHAVE = 'gestao';

const vazio = (): DadosDaGestaoNoMock => ({
  planos: { editados: {}, novos: [] },
  grade: { alteradas: {}, novas: [], canceladas: [] },
  avisos: [],
  lembretes: {},
  eventos: [],
  formulario: null,
  rede: { regras: null, novas: [] },
  pixReenviados: {},
  equipe: [],
  historico: [],
});

export function lerGestao(academia: Academia): DadosDaGestaoNoMock {
  return { ...vazio(), ...lerStore(academia.endereco.slug, CHAVE, vazio) };
}

export function mudarGestao(
  academia: Academia,
  mudar: (d: DadosDaGestaoNoMock) => DadosDaGestaoNoMock,
): DadosDaGestaoNoMock {
  const novo = mudar(lerGestao(academia));
  gravarStore(academia.endereco.slug, CHAVE, novo);
  return novo;
}

/** Registra no histórico de configuração (autor e data). */
export function registrar(
  academia: Academia,
  autor: string,
  area: AreaDoHistorico,
  resumo: string,
): void {
  const em = agora().toISOString();
  mudarGestao(academia, (d) => ({
    ...d,
    historico: [
      { id: `h-${Date.parse(em).toString(36)}-${d.historico.length}`, em, autor, area, resumo },
      ...d.historico,
    ].slice(0, 50),
  }));
}

export function fixturesDaGestao(academia: Academia) {
  const fx = fixturesPorAcademia[academia.id];
  if (!fx) throw new Error(`Sem fixtures para ${academia.id}`);
  return fx;
}

/* ------------------------------------------------------------------ o que o aluno também lê */

/** Planos da academia com as edições do dono (todos, inclusive os escondidos da vitrine). */
export function planosDa(academia: Academia): Plano[] {
  const g = lerGestao(academia).planos;
  return [
    ...fixturesDaGestao(academia).planos.map((p) => g.editados[p.id] ?? p),
    ...g.novos.map((p) => g.editados[p.id] ?? p),
  ];
}

/** Avisos das fixtures mais os que o dono publicou. */
export function listaDeAvisosDa(academia: Academia): Omit<Aviso, 'lido' | 'confirmadoEm'>[] {
  return [
    ...lerGestao(academia).avisos.map((a) => a.aviso),
    ...fixturesDaGestao(academia).listaDeAvisos,
  ];
}

export function eventosDa(academia: Academia): Omit<Evento, 'minhaInscricao'>[] {
  return [...fixturesDaGestao(academia).eventos, ...lerGestao(academia).eventos];
}

export function formularioDa(academia: Academia): FormularioCadastro {
  return lerGestao(academia).formulario ?? fixturesDaGestao(academia).formulario;
}

/** Grade fixa com as aulas novas do dono. */
export function gradeDa(academia: Academia): HorarioDaGrade[] {
  return [...fixturesDaGestao(academia).grade, ...lerGestao(academia).grade.novas];
}
