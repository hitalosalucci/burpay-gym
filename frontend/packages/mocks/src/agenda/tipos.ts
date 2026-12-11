import type {
  Assinatura,
  Aviso,
  Evento,
  FichaCompleta,
  Inscricao,
  Recorde,
  WodDoDia,
  Checkin,
  Coach,
  Convite,
  CorAvatar,
  FormularioCadastro,
  LugarNaFila,
  Plano,
  ResumoDaFicha,
  ResumoDeAvisos,
  TreinoDoDia,
} from '@burpay/contracts';
import type { SemanaFechada } from '@burpay/contracts/regras';

/** Horário da grade semanal (PRD · Grade semanal). Dias: 1 = segunda … 7 = domingo. */
export interface HorarioDaGrade {
  dias: number[];
  hora: string;
  modalidadeId: string;
  coachId: string;
  capacidade: number | null;
  sala: string;
  duracaoMin: number;
  /** Nesses dias a aula vive cheia, com fila (o horário disputado do box). */
  cheia?: { dias: number[]; fila: number };
}

/** Colega de turma (aparece em "quem vai"). */
export interface Colega {
  id: string;
  nome: string;
  iniciais: string;
  corAvatar: CorAvatar;
}

/** Estado inicial de um aluno de exemplo. O mock grava as mudanças no localStorage. */
export interface DadosDoAluno {
  contaId: string;
  meta: number;
  assinatura: Assinatura | null;
  checkins: Checkin[];
  fila: (LugarNaFila & { aulaId: string })[];
  /** Antes desta semana: dias em que treinou e o resumo das semanas (para a sequência). */
  historico: { diasTreinados: string[]; semanasAnteriores: SemanaFechada[] };
  /** Desde quando treina na academia (tempo de casa e mapa da evolução). */
  desde?: string;
  /** Maior sequência de semanas na meta, contando as antigas. */
  melhorSequencia?: number;
  recordes?: Recorde[];
  inscricoes?: Inscricao[];
}

/** O que a equipe sabe de alguém (saúde, notas, frequência). Só a equipe vê. */
export interface InfoDaEquipe {
  idade?: number;
  /** Linha curta para a lista: "Ombro direito: sem overhead pesado". */
  saude?: string;
  saudeDetalhe?: string;
  nota?: string;
  /** "MM-DD". */
  aniversario?: string;
  desde?: string;
  plano?: string;
  /** Presenças nas 4 últimas semanas, a mais antiga primeiro. */
  semanas?: [number, number, number, number];
  /** Último treino antes de hoje (yyyy-MM-dd). */
  ultimoTreino?: string;
  termoPendente?: boolean;
  diasDeAtraso?: number;
  /** Dias até a próxima cobrança. */
  venceEmDias?: number;
  recordes?: Recorde[];
  /** Cancelou o plano; treina até esta data (yyyy-MM-dd). */
  cancelouAte?: string;
}

/** Mensalidade em aberto de alguém da turma que não é conta de exemplo. */
export interface Devedor {
  id: string;
  plano: string;
  centavos: number;
  diasDeAtraso: number;
  venceuEm: string;
  historico: string | null;
}

/** Fichas que o professor montou para um aluno (academia). */
export interface FichasDeExemplo {
  objetivo: string;
  semanas: number;
  fichas: FichaCompleta[];
  publicadaEm: string | null;
}

export interface DadosDaEquipe {
  pessoas: Record<string, InfoDaEquipe>;
  devedores: Devedor[];
  fichas: Record<string, FichasDeExemplo>;
}

/** Outra unidade da rede (a principal é a própria academia). */
export interface UnidadeDeExemplo {
  id: string;
  nome: string;
  endereco: string;
  horario: string;
  codigo: string;
  alunos: number;
  aulasPorSemana: number;
  ocupacaoPct: number;
  equipe: number;
}

/** O que só o dono vê: conta de recebimento, unidades e regras da rede. */
export interface DadosDaGestao {
  contaFinal: string;
  horario: string;
  outrasUnidades: UnidadeDeExemplo[];
  rede: { planoNaRede: boolean; rankingUnico: boolean; contaUnica: boolean };
}

export interface FixturesDaAcademia {
  academiaId: string;
  /** Prefixo dos ids de aula: aula-<prefixo>-20261209-1800. */
  prefixo: string;
  coaches: Coach[];
  grade: HorarioDaGrade[];
  planos: Plano[];
  turma: Colega[];
  /** Quem aparece com a etiqueta "1ª aula" nas listas. */
  primeiraAula: string[];
  alunos: DadosDoAluno[];
  formulario: FormularioCadastro;
  convites: Convite[];
  /** Resumo do WOD por dia (início e folha da aula), derivado de `wods`. */
  treinos: TreinoDoDia[];
  /** WOD completo por dia e tipo de aula (box). */
  wods: WodDoDia[];
  /** Ficha completa do aluno (academia sem WOD). */
  fichaCompleta: FichaCompleta | null;
  /** Avisos da central (o estado de lido é por aluno, no mock). */
  listaDeAvisos: Aviso[];
  /** Eventos; `minhaInscricao` sai das inscrições de cada aluno. */
  eventos: Omit<Evento, 'minhaInscricao'>[];
  /** Ficha do aluno (academia sem WOD). */
  ficha: ResumoDaFicha | null;
  avisos: ResumoDeAvisos;
  /** Saúde, notas, frequência e cobranças que a equipe vê. */
  equipe: DadosDaEquipe;
  gestao: DadosDaGestao;
  /** Ajustes de lotação por aula: "2026-12-09 18:00". */
  ajustes: Record<string, { ocupadas?: number; naFila?: number }>;
}
