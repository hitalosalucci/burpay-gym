import type {
  AlunoNaGestao,
  AvisoNaGestao,
  ConviteDeEquipe,
  EdicaoDaAula,
  EdicaoDePlano,
  EquipeDaAcademia,
  EventoNaGestao,
  ExcecaoDaAgenda,
  FormularioCadastro,
  GradeDaSemana,
  Liberacoes,
  Marca,
  MembroDaEquipe,
  MudancaNoHistorico,
  NovaAulaNaGrade,
  NovaExcecao,
  NovaUnidade,
  NovoAviso,
  NovoEvento,
  PainelDoDono,
  PlanoNaGestao,
  PublicoDoAviso,
  RedeDaAcademia,
  RegrasAgenda,
  RegrasDaRede,
  ResumoFinanceiro,
  Unidade,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

export type ContextoDaGestao = ContextoDoAluno;

/**
 * Painel do dono (PRD · Painel gerencial e Configurações): números do mês, alunos, financeiro,
 * planos, grade, eventos, avisos, equipe, regras, marca, formulário e unidades.
 * Cada método confere a permissão (`SEM_PERMISSAO`), como o backend fará.
 */
export interface GestaoService {
  painel(ctx: ContextoDaGestao): Promise<PainelDoDono>;
  alunos(ctx: ContextoDaGestao): Promise<AlunoNaGestao[]>;

  financeiro(ctx: ContextoDaGestao): Promise<ResumoFinanceiro>;
  /** Reenvia o Pix de quem está em atraso (todos, ou só os escolhidos). Devolve quantos. */
  reenviarPix(ctx: ContextoDaGestao, contaIds: string[] | null): Promise<number>;

  planos(ctx: ContextoDaGestao): Promise<PlanoNaGestao[]>;
  salvarPlano(ctx: ContextoDaGestao, plano: EdicaoDePlano): Promise<PlanoNaGestao>;

  grade(ctx: ContextoDaGestao, segunda: string): Promise<GradeDaSemana>;
  editarAula(ctx: ContextoDaGestao, edicao: EdicaoDaAula): Promise<void>;
  novaAula(ctx: ContextoDaGestao, aula: NovaAulaNaGrade): Promise<void>;
  novaExcecao(ctx: ContextoDaGestao, excecao: NovaExcecao): Promise<ExcecaoDaAgenda>;
  removerExcecao(ctx: ContextoDaGestao, id: string): Promise<void>;

  eventos(ctx: ContextoDaGestao): Promise<EventoNaGestao[]>;
  criarEvento(ctx: ContextoDaGestao, evento: NovoEvento): Promise<EventoNaGestao>;

  avisos(ctx: ContextoDaGestao): Promise<AvisoNaGestao[]>;
  /** Quantas pessoas cada público alcança. */
  publicos(ctx: ContextoDaGestao): Promise<Record<PublicoDoAviso, number>>;
  publicarAviso(ctx: ContextoDaGestao, aviso: NovoAviso): Promise<AvisoNaGestao>;
  /** Lembra quem ainda não confirmou. Devolve quantos. */
  lembrarAviso(ctx: ContextoDaGestao, id: string): Promise<number>;

  equipe(ctx: ContextoDaGestao): Promise<EquipeDaAcademia>;
  salvarLiberacoes(ctx: ContextoDaGestao, liberacoes: Liberacoes): Promise<Liberacoes>;
  convidarParaEquipe(ctx: ContextoDaGestao, convite: ConviteDeEquipe): Promise<MembroDaEquipe>;

  salvarRegras(ctx: ContextoDaGestao, regras: RegrasAgenda): Promise<RegrasAgenda>;
  salvarMarca(ctx: ContextoDaGestao, marca: Marca): Promise<Marca>;
  /** Logo da abertura: PNG, JPG, WebP ou SVG de até 1 MB. Devolve o endereço da imagem. */
  enviarLogo(ctx: ContextoDaGestao, arquivo: Blob): Promise<{ url: string }>;

  formulario(ctx: ContextoDaGestao): Promise<FormularioCadastro>;
  salvarFormulario(
    ctx: ContextoDaGestao,
    formulario: FormularioCadastro,
  ): Promise<FormularioCadastro>;

  rede(ctx: ContextoDaGestao): Promise<RedeDaAcademia>;
  salvarRegrasDaRede(ctx: ContextoDaGestao, regras: RegrasDaRede): Promise<RegrasDaRede>;
  novaUnidade(ctx: ContextoDaGestao, unidade: NovaUnidade): Promise<Unidade>;

  historico(ctx: ContextoDaGestao): Promise<MudancaNoHistorico[]>;
}
