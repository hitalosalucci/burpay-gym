import { z } from 'zod';
import { Marca, RegrasAgenda, type Academia } from './academia';
import { CategoriaAviso } from './aviso';
import { Centavos, DataHoraISO, DataISO, HoraMinuto, Id } from './comum';
import { TomDaSituacao } from './equipe';
import { Ajuste, Liberacoes } from './permissoes';
import { CorAvatar, PerfilAcademia } from './pessoa';
import { Periodo, Plano } from './plano';

/* ------------------------------------------------------------------ ajustes da academia */

export const Fechamento = z.object({ data: DataISO, motivo: z.string().min(1).max(60) });
export type Fechamento = z.infer<typeof Fechamento>;

/**
 * O que o dono muda e vale para o app inteiro, no servidor também (marca no HTML, permissões nas
 * guardas). Na fase de mocks fica num cookie de desenvolvimento; na fase 2, no backend.
 */
export const AjustesDaAcademia = z.object({
  marca: Marca.optional(),
  regras: RegrasAgenda.optional(),
  liberacoes: Liberacoes.optional(),
  fechamentos: z.array(Fechamento).max(30).optional(),
});
export type AjustesDaAcademia = z.infer<typeof AjustesDaAcademia>;

/** A academia com os ajustes do dono por cima (o que não foi ajustado segue o padrão). */
export function aplicarAjustes(academia: Academia, ajustes: AjustesDaAcademia | null): Academia {
  if (!ajustes) return academia;
  return {
    ...academia,
    marca: ajustes.marca ?? academia.marca,
    regras: ajustes.regras ?? academia.regras,
    liberacoes: ajustes.liberacoes ?? academia.liberacoes,
    fechamentos: ajustes.fechamentos ?? academia.fechamentos,
  };
}

/** Cada mudança de configuração fica no histórico, com autor e data (PRD · Configurações). */
export const AreaDoHistorico = z.enum([
  'regras',
  'marca',
  'equipe',
  'agenda',
  'planos',
  'formulario',
  'unidades',
]);
export type AreaDoHistorico = z.infer<typeof AreaDoHistorico>;

export const MudancaNoHistorico = z.object({
  id: Id,
  em: DataHoraISO,
  autor: z.string(),
  area: AreaDoHistorico,
  resumo: z.string(),
});
export type MudancaNoHistorico = z.infer<typeof MudancaNoHistorico>;

/* ------------------------------------------------------------------ painel */

export const FaixaDeAtraso = z.object({
  rotulo: z.string(),
  alunos: z.number().int().min(0),
  centavos: Centavos,
});
export type FaixaDeAtraso = z.infer<typeof FaixaDeAtraso>;

export const AcaoComAluno = z.enum(['abrir', 'cobrar', 'aviso', 'renovar']);
export type AcaoComAluno = z.infer<typeof AcaoComAluno>;

export const SituacaoNaGestao = z.enum(['em-dia', 'vencendo', 'atraso', 'bloqueado', 'cancelou']);
export type SituacaoNaGestao = z.infer<typeof SituacaoNaGestao>;

export const AlunoNaGestao = z.object({
  contaId: Id,
  nome: z.string(),
  iniciais: z.string(),
  corAvatar: CorAvatar,
  plano: z.string().nullable(),
  situacao: z.object({ chave: SituacaoNaGestao, texto: z.string(), tom: TomDaSituacao }),
  ultimaPresenca: DataHoraISO.nullable(),
  /** Aulas por semana nas últimas 4 semanas, da mais antiga para a atual. */
  semanas: z.array(z.number().int().min(0)).length(4),
  meta: z.object({ feitas: z.number().int().min(0), alvo: z.number().int().min(1) }),
  proximaCobranca: z.object({
    data: DataISO.nullable(),
    centavos: Centavos.nullable(),
    texto: z.string(),
  }),
  emRisco: z.boolean(),
  novo: z.boolean(),
  acao: AcaoComAluno,
});
export type AlunoNaGestao = z.infer<typeof AlunoNaGestao>;

export const AlertaDoPainel = z.object({
  id: Id,
  tom: TomDaSituacao,
  texto: z.string(),
  acao: z.string(),
  /** Rota interna da academia. */
  destino: z.string(),
});
export type AlertaDoPainel = z.infer<typeof AlertaDoPainel>;

export const MapaDeOcupacao = z.object({
  dias: z.array(z.string()),
  linhas: z.array(
    z.object({
      hora: HoraMinuto,
      /** % das vagas usadas; null = sem aula nesse dia e hora. */
      celulas: z.array(z.number().int().min(0).max(100).nullable()),
    }),
  ),
  /** "19:00 de segunda a quinta lotou em 11 de 16 aulas: candidato a horário extra." */
  leitura: z.string().nullable(),
});
export type MapaDeOcupacao = z.infer<typeof MapaDeOcupacao>;

export const PainelDoDono = z.object({
  /** Primeiro dia do mês. */
  mes: DataISO,
  ate: DataHoraISO,
  recebidoCentavos: Centavos,
  previstoCentavos: Centavos,
  recebidoHojeCentavos: Centavos,
  recorrenteCentavos: Centavos,
  recorrenteAnteriorCentavos: Centavos,
  ticketMedioCentavos: Centavos,
  atraso: z.object({
    centavos: Centavos,
    alunos: z.number().int().min(0),
    bloqueados: z.number().int().min(0),
    faixas: z.array(FaixaDeAtraso).length(4),
  }),
  alunos: z.object({
    ativos: z.number().int().min(0),
    novos: z.number().int().min(0),
    cancelaram: z.number().int().min(0),
  }),
  meta: z.object({ batendoPct: z.number().int().min(0).max(100), mediaSemanal: z.number() }),
  ocupacao: MapaDeOcupacao,
  risco: z.array(AlunoNaGestao),
  alertas: z.array(AlertaDoPainel),
  aulasHoje: z.number().int().min(0),
});
export type PainelDoDono = z.infer<typeof PainelDoDono>;

/* ------------------------------------------------------------------ financeiro */

export const SituacaoDaCobranca = z.enum([
  'atrasada',
  'paga',
  'manual',
  'agendada',
  'pix-enviado',
  'recebendo',
]);
export type SituacaoDaCobranca = z.infer<typeof SituacaoDaCobranca>;

export const CobrancaNaGestao = z.object({
  id: Id,
  contaId: Id.nullable(),
  nome: z.string(),
  referente: z.string(),
  forma: z.string(),
  vencimento: DataISO,
  centavos: Centavos,
  situacao: SituacaoDaCobranca,
  diasDeAtraso: z.number().int().min(0),
  registradoPor: z.string().nullable(),
});
export type CobrancaNaGestao = z.infer<typeof CobrancaNaGestao>;

export const ResumoFinanceiro = z.object({
  mes: DataISO,
  ate: DataHoraISO,
  recebidoCentavos: Centavos,
  previstoCentavos: Centavos,
  aReceberCentavos: Centavos,
  cobrancasAgendadas: z.number().int().min(0),
  atraso: z.object({
    centavos: Centavos,
    alunos: z.number().int().min(0),
    bloqueados: z.number().int().min(0),
  }),
  taxasCentavos: Centavos,
  meses: z.array(z.object({ mes: DataISO, centavos: Centavos, parcial: z.boolean() })),
  formas: z.array(z.object({ rotulo: z.string(), pct: z.number().int().min(0).max(100) })),
  conta: z.object({ titular: z.string(), final: z.string(), conectada: z.boolean() }),
  cobrancas: z.array(CobrancaNaGestao),
});
export type ResumoFinanceiro = z.infer<typeof ResumoFinanceiro>;

/* ------------------------------------------------------------------ planos */

export const PlanoNaGestao = Plano.extend({
  assinantes: z.number().int().min(0),
});
export type PlanoNaGestao = z.infer<typeof PlanoNaGestao>;

export const EdicaoDePlano = z.object({
  /** null = plano novo. */
  id: Id.nullable(),
  nome: z.string().trim().min(2, 'Dê um nome ao plano.').max(30),
  descricao: z.string().max(80),
  mensalCentavos: Centavos.min(100, 'Informe a mensalidade.'),
  /** 0 = sem limite. */
  aulasPorSemana: z.number().int().min(0).max(7),
  periodos: z
    .array(
      z.object({ periodo: Periodo, ativo: z.boolean(), descontoPct: z.number().min(0).max(50) }),
    )
    .refine((p) => p.some((x) => x.ativo), 'Ofereça pelo menos um período.'),
  vendaNoApp: z.boolean(),
});
export type EdicaoDePlano = z.infer<typeof EdicaoDePlano>;

/* ------------------------------------------------------------------ agenda (grade) */

export const AulaNaGrade = z.object({
  id: Id,
  data: DataISO,
  hora: HoraMinuto,
  modalidadeId: Id,
  professorId: Id.nullable(),
  professor: z.string().nullable(),
  capacidade: z.number().int().min(1).nullable(),
  extra: z.boolean(),
  /** Mudou nesta grade (coach, vagas ou horário novo). */
  alterada: z.boolean(),
});
export type AulaNaGrade = z.infer<typeof AulaNaGrade>;

export const TipoDeExcecao = z.enum(['fechado', 'canceladas']);
export type TipoDeExcecao = z.infer<typeof TipoDeExcecao>;

export const ExcecaoDaAgenda = z.object({
  id: Id,
  data: DataISO,
  tipo: TipoDeExcecao,
  motivo: z.string(),
  horas: z.array(HoraMinuto),
});
export type ExcecaoDaAgenda = z.infer<typeof ExcecaoDaAgenda>;

export const GradeDaSemana = z.object({
  segunda: DataISO,
  dias: z.array(DataISO).length(7),
  horas: z.array(HoraMinuto),
  aulas: z.array(AulaNaGrade),
  aulasPorSemana: z.number().int().min(0),
  excecoes: z.array(ExcecaoDaAgenda),
  professores: z.array(z.object({ contaId: Id, nome: z.string() })),
});
export type GradeDaSemana = z.infer<typeof GradeDaSemana>;

/** Mudança numa aula da grade fixa: vale para as próximas semanas. */
export const EdicaoDaAula = z.object({
  aulaId: Id,
  professorId: Id.nullable(),
  capacidade: z.number().int().min(1).max(200),
});
export type EdicaoDaAula = z.infer<typeof EdicaoDaAula>;

export const NovaAulaNaGrade = z.object({
  /** 1 = segunda … 7 = domingo. */
  diasDaSemana: z.array(z.number().int().min(1).max(7)).min(1, 'Escolha pelo menos um dia.'),
  hora: HoraMinuto,
  duracaoMin: z.number().int().min(15).max(240),
  modalidadeId: Id,
  professorId: Id.nullable(),
  capacidade: z.number().int().min(1).max(200),
});
export type NovaAulaNaGrade = z.infer<typeof NovaAulaNaGrade>;

export const NovaExcecao = z
  .object({
    data: DataISO,
    tipo: TipoDeExcecao,
    motivo: z.string().trim().min(3, 'Diga o motivo, como "Natal".').max(60),
    horas: z.array(HoraMinuto),
  })
  .refine((e) => e.tipo === 'fechado' || e.horas.length > 0, {
    message: 'Escolha as aulas canceladas.',
    path: ['horas'],
  });
export type NovaExcecao = z.infer<typeof NovaExcecao>;

/* ------------------------------------------------------------------ eventos */

export const InscritoNoEvento = z.object({
  nome: z.string(),
  categoria: z.string().nullable(),
  camiseta: z.string().nullable(),
  pagoEm: DataHoraISO.nullable(),
});
export type InscritoNoEvento = z.infer<typeof InscritoNoEvento>;

export const EventoNaGestao = z.object({
  id: Id,
  titulo: z.string(),
  resumo: z.string(),
  inicio: DataHoraISO,
  fim: DataHoraISO,
  responsavel: z.string().nullable(),
  precoCentavos: Centavos,
  capacidade: z.number().int().min(1).nullable(),
  inscritos: z.number().int().min(0),
  inscricaoAte: DataISO,
  categorias: z.array(
    z.object({
      nome: z.string(),
      inscritos: z.number().int().min(0),
      vagas: z.number().nullable(),
    }),
  ),
  recebidoCentavos: Centavos,
  encerrado: z.boolean(),
  lista: z.array(InscritoNoEvento),
});
export type EventoNaGestao = z.infer<typeof EventoNaGestao>;

export const NovoEvento = z.object({
  titulo: z.string().trim().min(3, 'Dê um nome ao evento.').max(40),
  resumo: z.string().trim().max(80),
  data: DataISO,
  hora: HoraMinuto,
  duracaoMin: z.number().int().min(30).max(720),
  precoCentavos: Centavos,
  capacidade: z.number().int().min(1).max(500).nullable(),
  inscricaoAte: DataISO,
  categorias: z.array(z.string().trim().min(1).max(20)).max(5),
  pedeCamiseta: z.boolean(),
});
export type NovoEvento = z.infer<typeof NovoEvento>;

/* ------------------------------------------------------------------ avisos */

export const FormatoDoAviso = z.enum(['push', 'modal', 'banner', 'card']);
export type FormatoDoAviso = z.infer<typeof FormatoDoAviso>;

export const PublicoDoAviso = z.enum(['todos', 'em-risco', 'atrasados', 'novos']);
export type PublicoDoAviso = z.infer<typeof PublicoDoAviso>;

export const AvisoNaGestao = z.object({
  id: Id,
  categoria: CategoriaAviso,
  titulo: z.string(),
  publicadoEm: DataHoraISO,
  autor: z.string(),
  formatos: z.array(FormatoDoAviso),
  publico: z.object({ rotulo: z.string(), total: z.number().int().min(0) }),
  abriram: z.number().int().min(0),
  /** null = o aviso não pede confirmação. */
  confirmaram: z.number().int().min(0).nullable(),
  faltam: z.array(z.object({ nome: z.string(), abriuEm: DataHoraISO.nullable() })),
});
export type AvisoNaGestao = z.infer<typeof AvisoNaGestao>;

export const NovoAviso = z.object({
  titulo: z.string().trim().min(3, 'Escreva um título.').max(60),
  texto: z.string().trim().min(3, 'Escreva o aviso.').max(500),
  categoria: CategoriaAviso,
  formatos: z.array(FormatoDoAviso).min(1, 'Escolha onde o aviso aparece.'),
  publico: PublicoDoAviso,
  /** Até quando o banner e o card ficam no ar. */
  ate: DataISO.nullable(),
});
export type NovoAviso = z.infer<typeof NovoAviso>;

/* ------------------------------------------------------------------ equipe e permissões */

export const MembroDaEquipe = z.object({
  contaId: Id,
  nome: z.string(),
  iniciais: z.string(),
  corAvatar: CorAvatar,
  perfis: z.array(PerfilAcademia),
  resumo: z.string(),
  excecoes: Ajuste.nullable(),
  convite: z.boolean(),
});
export type MembroDaEquipe = z.infer<typeof MembroDaEquipe>;

export const EquipeDaAcademia = z.object({
  membros: z.array(MembroDaEquipe),
  liberacoes: Liberacoes,
});
export type EquipeDaAcademia = z.infer<typeof EquipeDaAcademia>;

export const ConviteDeEquipe = z.object({
  nome: z.string().trim().min(3, 'Escreva o nome e o sobrenome.').max(60),
  celular: z.string().regex(/^\d{10,11}$/, 'Celular com DDD, só números.'),
  perfil: z.enum(['professor', 'recepcao']),
});
export type ConviteDeEquipe = z.infer<typeof ConviteDeEquipe>;

/* ------------------------------------------------------------------ unidades */

export const Unidade = z.object({
  id: Id,
  nome: z.string(),
  endereco: z.string(),
  alunos: z.number().int().min(0),
  aulasPorSemana: z.number().int().min(0),
  ocupacaoPct: z.number().int().min(0).max(100),
  horario: z.string(),
  recebimento: z.string(),
  codigo: z.string(),
  equipe: z.number().int().min(0),
});
export type Unidade = z.infer<typeof Unidade>;

export const RegrasDaRede = z.object({
  planoNaRede: z.boolean(),
  rankingUnico: z.boolean(),
  contaUnica: z.boolean(),
});
export type RegrasDaRede = z.infer<typeof RegrasDaRede>;

export const RedeDaAcademia = z.object({
  unidades: z.array(Unidade).min(1),
  regras: RegrasDaRede,
});
export type RedeDaAcademia = z.infer<typeof RedeDaAcademia>;

export const NovaUnidade = z.object({
  nome: z.string().trim().min(2, 'Dê um nome à unidade.').max(30),
  endereco: z.string().trim().min(5, 'Escreva o endereço.').max(80),
  horario: z.string().trim().max(60),
});
export type NovaUnidade = z.infer<typeof NovaUnidade>;
