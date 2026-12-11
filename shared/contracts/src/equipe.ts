import { z } from 'zod';
import { Coach } from './aula';
import { Centavos, DataHoraISO, DataISO, HoraMinuto, Id } from './comum';
import { CorAvatar } from './pessoa';
import { Recorde, TipoDeResultado, FichaCompleta, WodDoDia } from './treino';

/** Pessoa como a equipe vê nas listas: nome, avatar e iniciais. */
export const PessoaDaAcademia = z.object({
  contaId: Id,
  nome: z.string().min(1),
  iniciais: z.string().min(1).max(3),
  corAvatar: CorAvatar,
});
export type PessoaDaAcademia = z.infer<typeof PessoaDaAcademia>;

/**
 * O que o coach precisa saber de alguém da turma, numa linha só (o mais importante vence):
 * saúde, plano em atraso, primeira aula, voltou depois de sumir, aniversário, meta batida.
 */
export const TipoDeMarcador = z.enum([
  'saude',
  'atraso',
  'primeira',
  'volta',
  'aniversario',
  'meta',
  'encaixe',
  'nenhum',
]);
export type TipoDeMarcador = z.infer<typeof TipoDeMarcador>;

export const Marcador = z.object({ tipo: TipoDeMarcador, texto: z.string() });
export type Marcador = z.infer<typeof Marcador>;

export const PessoaNaLista = PessoaDaAcademia.extend({
  marcador: Marcador,
  /** Hora do check-in pelo app; null no encaixe. */
  checkinEm: DataHoraISO.nullable(),
  /** Presença marcada na chamada (modo B). No modo A, todo check-in já é presença. */
  presente: z.boolean(),
  encaixe: z.boolean(),
});
export type PessoaNaLista = z.infer<typeof PessoaNaLista>;

export const SituacaoDaChamada = z.enum(['antes', 'aberta', 'fechada', 'nao-feita']);
export type SituacaoDaChamada = z.infer<typeof SituacaoDaChamada>;

/** Aula como a equipe vê: lotação, fila, quem pede atenção e a chamada. */
export const AulaDaEquipe = z.object({
  id: Id,
  modalidadeId: Id,
  inicio: DataHoraISO,
  fim: DataHoraISO,
  coach: Coach,
  capacidade: z.number().int().min(1).nullable(),
  ocupadas: z.number().int().min(0),
  naFila: z.number().int().min(0),
  primeiras: z.number().int().min(0),
  /** Quantos na lista pedem atenção (saúde, atraso, volta). */
  atencao: z.number().int().min(0),
  extra: z.boolean(),
  cancelada: z.boolean(),
  chamada: z.object({
    situacao: SituacaoDaChamada,
    presentes: z.number().int().min(0),
    faltas: z.number().int().min(0),
  }),
});
export type AulaDaEquipe = z.infer<typeof AulaDaEquipe>;

export const ListaDaAula = z.object({
  aula: AulaDaEquipe,
  pessoas: z.array(PessoaNaLista),
  modo: z.enum(['checkin', 'chamada']),
  /** Até quando a chamada pode ser feita; depois, as reservas ficam "não confirmadas". */
  prazoDaChamada: DataHoraISO,
});
export type ListaDaAula = z.infer<typeof ListaDaAula>;

/** Início do professor: números do dia e as aulas dele. */
export const HojeDoProfessor = z.object({
  reservas: z.number().int().min(0),
  primeiras: z.number().int().min(0),
  /** A aula com mais gente na fila hoje. */
  maiorFila: z.object({ hora: HoraMinuto, pessoas: z.number().int().min(1) }).nullable(),
  /** Próximo dia de aula sem WOD publicado (só box). */
  semWod: DataISO.nullable(),
  aulas: z.array(AulaDaEquipe),
});
export type HojeDoProfessor = z.infer<typeof HojeDoProfessor>;

export const DiaDoProfessor = z.object({ dia: DataISO, aulas: z.array(AulaDaEquipe) });
export type DiaDoProfessor = z.infer<typeof DiaDoProfessor>;

export const NovaAulaExtra = z.object({
  dia: DataISO,
  hora: HoraMinuto,
  duracaoMin: z.number().int().min(15).max(240),
  modalidadeId: Id,
  capacidade: z.number().int().min(1).max(200),
  /** Push e card no início de quem costuma treinar nesse horário. */
  avisar: z.boolean(),
});
export type NovaAulaExtra = z.infer<typeof NovaAulaExtra>;

/** Resultado da busca para encaixar alguém na aula. */
export const CandidatoAoEncaixe = PessoaDaAcademia.extend({
  /** "Em dia · 2x por semana · 1 de 2 nesta semana". */
  situacao: z.string(),
  pode: z.boolean(),
  /** Por que não pode ("Plano em atraso: check-in bloqueado"). */
  motivo: z.string().nullable(),
  jaNaAula: z.boolean(),
});
export type CandidatoAoEncaixe = z.infer<typeof CandidatoAoEncaixe>;

export const TomDaSituacao = z.enum(['neutro', 'info', 'atencao', 'perigo']);
export type TomDaSituacao = z.infer<typeof TomDaSituacao>;

export const GrupoDeAlunos = z.enum(['hoje', 'risco', 'novos']);
export type GrupoDeAlunos = z.infer<typeof GrupoDeAlunos>;

/** Linha da lista de alunos da equipe. */
export const AlunoDaEquipe = PessoaDaAcademia.extend({
  situacao: z.object({ texto: z.string(), tom: TomDaSituacao }),
  /** Presenças por semana, das 4 últimas (a mais antiga primeiro). */
  semanas: z.array(z.number().int().min(0)).length(4),
  grupos: z.array(GrupoDeAlunos),
});
export type AlunoDaEquipe = z.infer<typeof AlunoDaEquipe>;

/** Perfil do aluno para a equipe. Saúde e notas só a equipe vê. */
export const PerfilParaEquipe = PessoaDaAcademia.extend({
  idade: z.number().int().min(10).max(110).nullable(),
  desde: DataISO,
  plano: z.string().nullable(),
  mediaPorSemana: z.number().min(0),
  semanasNaMeta: z.number().int().min(0),
  aulas: z.number().int().min(0),
  saude: z.object({ texto: z.string(), detalhe: z.string().nullable() }).nullable(),
  notas: z.string().max(1000),
  recordes: z.array(Recorde),
  /** Dias treinados nas últimas 4 semanas. */
  diasTreinados: z.array(DataISO),
  /** Academia com ficha: o aluno já tem ficha publicada. */
  temFicha: z.boolean(),
});
export type PerfilParaEquipe = z.infer<typeof PerfilParaEquipe>;

/** Situação do WOD de um dia e tipo de aula, no editor do professor. */
export const StatusDoWod = z.enum(['publicado', 'agendado', 'rascunho', 'vazio']);
export type StatusDoWod = z.infer<typeof StatusDoWod>;

export const WodDaSemana = z.object({
  data: DataISO,
  modalidadeId: Id,
  status: StatusDoWod,
  wod: WodDoDia.nullable(),
  /** Quando o aluno passa a ver (padrão: véspera às 20h). */
  publicaEm: DataHoraISO,
});
export type WodDaSemana = z.infer<typeof WodDaSemana>;

/** O que o professor escreve no editor: blocos de texto e o WOD com versões. */
export const EdicaoDeWod = z.object({
  data: DataISO,
  modalidadeId: Id,
  aquecimento: z.string().max(400),
  forca: z.string().max(400),
  formato: z.string().min(1).max(60),
  esquema: z.string().max(60),
  resultado: TipoDeResultado,
  capMin: z.number().int().min(1).max(120).nullable(),
  versoes: z.object({
    rx: z.string().max(400),
    scaled: z.string().max(400),
    iniciante: z.string().max(400),
  }),
  publicar: z.boolean(),
});
export type EdicaoDeWod = z.infer<typeof EdicaoDeWod>;

/** Fichas de um aluno (academia): A, B, C… montadas pelo professor. */
export const FichasDoAluno = z.object({
  aluno: PessoaDaAcademia,
  /** "Hipertrofia". */
  objetivo: z.string(),
  semanas: z.number().int().min(1).max(52),
  fichas: z.array(FichaCompleta),
  publicadaEm: DataHoraISO.nullable(),
  rascunhoEm: DataHoraISO.nullable(),
});
export type FichasDoAluno = z.infer<typeof FichasDoAluno>;

/** Quem chega para a próxima aula, como o balcão vê. */
export const SituacaoNoBalcao = z.enum(['bloqueado', 'termo', 'vence', 'em-dia']);
export type SituacaoNoBalcao = z.infer<typeof SituacaoNoBalcao>;

export const HojeDaRecepcao = z.object({
  checkinsHoje: z.number().int().min(0),
  primeiras: z.number().int().min(0),
  bloqueados: z.number().int().min(0),
  proxima: z
    .object({
      aulaId: Id,
      inicio: DataHoraISO,
      ocupadas: z.number().int().min(0),
      capacidade: z.number().int().min(1).nullable(),
    })
    .nullable(),
  chegando: z.array(PessoaDaAcademia.extend({ situacao: SituacaoNoBalcao, texto: z.string() })),
});
export type HojeDaRecepcao = z.infer<typeof HojeDaRecepcao>;

export const CadastroNoBalcao = z.object({
  nome: z.string().trim().min(3, 'Escreva o nome e o sobrenome.'),
  celular: z.string().regex(/^\d{10,11}$/, 'Celular com DDD, só números.'),
  /** null: o aluno escolhe no app. */
  planoId: Id.nullable(),
  /** Primeira aula já reservada; null sem aula marcada. */
  aulaId: Id.nullable(),
});
export type CadastroNoBalcao = z.infer<typeof CadastroNoBalcao>;

export const ConviteDoBalcao = z.object({
  codigo: z.string().min(4),
  link: z.string(),
  validoAte: DataHoraISO,
  nome: z.string(),
  celular: z.string().regex(/^\d{10,11}$/),
  aula: z.object({ inicio: DataHoraISO }).nullable(),
});
export type ConviteDoBalcao = z.infer<typeof ConviteDoBalcao>;

export const FormaNoBalcao = z.enum(['dinheiro', 'maquininha', 'pix-conta', 'transferencia']);
export type FormaNoBalcao = z.infer<typeof FormaNoBalcao>;

/** Mensalidade em aberto que o balcão pode receber. */
export const CobrancaNoBalcao = PessoaDaAcademia.extend({
  centavos: Centavos,
  diasDeAtraso: z.number().int().min(0),
  bloqueado: z.boolean(),
  plano: z.string(),
  venceuEm: DataISO,
  /** "Pix enviado 2 vezes, sem resposta." */
  historico: z.string().nullable(),
});
export type CobrancaNoBalcao = z.infer<typeof CobrancaNoBalcao>;

export const BaixaManual = z.object({
  contaId: Id,
  forma: FormaNoBalcao,
  centavos: Centavos.positive(),
  observacao: z.string().max(140),
});
export type BaixaManual = z.infer<typeof BaixaManual>;

export const Recibo = z.object({
  contaId: Id,
  nome: z.string(),
  referente: z.string(),
  forma: FormaNoBalcao,
  centavos: Centavos,
  registradoPor: z.string(),
  registradoEm: DataHoraISO,
  proximaCobranca: DataISO.nullable(),
});
export type Recibo = z.infer<typeof Recibo>;
