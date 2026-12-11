import type {
  AlunoDaEquipe,
  AulaDaEquipe,
  BaixaManual,
  CadastroNoBalcao,
  CandidatoAoEncaixe,
  CobrancaNoBalcao,
  ConviteDoBalcao,
  DiaDoProfessor,
  EdicaoDeWod,
  FichaCompleta,
  FichasDoAluno,
  HojeDaRecepcao,
  HojeDoProfessor,
  ListaDaAula,
  NovaAulaExtra,
  PerfilParaEquipe,
  Recibo,
  WodDaSemana,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Quem da equipe está usando: academia do endereço e a conta logada. */
export type ContextoDaEquipe = ContextoDoAluno;

/**
 * Professor e recepção (PRD · Perfis): aulas do dia, lista e chamada, encaixe, aula extra,
 * WOD da semana, alunos e fichas, cadastro no balcão e baixa manual.
 * Cada método confere a permissão (`SEM_PERMISSAO`), como o backend fará.
 */
export interface EquipeService {
  hoje(ctx: ContextoDaEquipe): Promise<HojeDoProfessor>;
  /** Suas aulas dia a dia, a partir de `desde` (7 dias). */
  agenda(ctx: ContextoDaEquipe, desde: string): Promise<DiaDoProfessor[]>;
  criarExtra(ctx: ContextoDaEquipe, nova: NovaAulaExtra): Promise<AulaDaEquipe>;

  lista(ctx: ContextoDaEquipe, aulaId: string): Promise<ListaDaAula | null>;
  buscarParaEncaixe(
    ctx: ContextoDaEquipe,
    aulaId: string,
    termo: string,
  ): Promise<CandidatoAoEncaixe[]>;
  /** Passa da lotação só com `confirmaLotacao` (`AULA_LOTADA`). */
  encaixar(
    ctx: ContextoDaEquipe,
    aulaId: string,
    contaId: string,
    confirmaLotacao: boolean,
  ): Promise<ListaDaAula>;
  /** Modo B: presença de uma pessoa, ou de todos (`contaId` null). */
  marcarPresenca(
    ctx: ContextoDaEquipe,
    aulaId: string,
    contaId: string | null,
    presente: boolean,
  ): Promise<ListaDaAula>;
  /** Fecha a chamada: quem não foi marcado vira falta. */
  fecharChamada(ctx: ContextoDaEquipe, aulaId: string): Promise<ListaDaAula>;

  /** Segunda a sábado da semana de `dia`, num tipo de aula. */
  wodsDaSemana(ctx: ContextoDaEquipe, dia: string, modalidadeId: string): Promise<WodDaSemana[]>;
  edicaoDoWod(ctx: ContextoDaEquipe, dia: string, modalidadeId: string): Promise<EdicaoDeWod>;
  salvarWod(ctx: ContextoDaEquipe, edicao: EdicaoDeWod): Promise<WodDaSemana>;

  alunos(ctx: ContextoDaEquipe): Promise<AlunoDaEquipe[]>;
  aluno(ctx: ContextoDaEquipe, contaId: string): Promise<PerfilParaEquipe | null>;
  salvarNota(ctx: ContextoDaEquipe, contaId: string, nota: string): Promise<void>;
  fichas(ctx: ContextoDaEquipe, contaId: string): Promise<FichasDoAluno | null>;
  salvarFichas(
    ctx: ContextoDaEquipe,
    contaId: string,
    fichas: FichaCompleta[],
    publicar: boolean,
  ): Promise<FichasDoAluno>;

  recepcao(ctx: ContextoDaEquipe): Promise<HojeDaRecepcao>;
  convidar(ctx: ContextoDaEquipe, cadastro: CadastroNoBalcao): Promise<ConviteDoBalcao>;
  cobrancas(ctx: ContextoDaEquipe): Promise<CobrancaNoBalcao[]>;
  darBaixa(ctx: ContextoDaEquipe, baixa: BaixaManual): Promise<Recibo>;
}
