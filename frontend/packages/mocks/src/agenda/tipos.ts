import type {
  Assinatura,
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
  /** WOD publicado por dia (box). */
  treinos: TreinoDoDia[];
  /** Ficha do aluno (academia sem WOD). */
  ficha: ResumoDaFicha | null;
  avisos: ResumoDeAvisos;
  /** Ajustes de lotação por aula: "2026-12-09 18:00". */
  ajustes: Record<string, { ocupadas?: number; naFila?: number }>;
}
