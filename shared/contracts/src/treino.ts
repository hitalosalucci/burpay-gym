import { z } from 'zod';
import { DataHoraISO, DataISO, Id } from './comum';

/** Resumo do treino do dia, para o início e a folha da aula. A Fase 4 detalha WOD e ficha. */
export const TreinoDoDia = z.object({
  data: DataISO,
  modalidadeId: Id,
  /** "FOR TIME · CAP 12". */
  formato: z.string(),
  /** "21 · 15 · 9". */
  titulo: z.string(),
  /** "Thruster 43/29 kg · Pull-up". */
  detalhe: z.string(),
});
export type TreinoDoDia = z.infer<typeof TreinoDoDia>;

/** Ficha da academia (sem WOD): o início mostra o próximo treino da ficha. */
export const ResumoDaFicha = z.object({
  id: Id,
  /** "TREINO B". */
  nome: z.string(),
  /** "Costas e bíceps". */
  foco: z.string(),
  exercicios: z.number().int().min(1),
  duracaoMin: z.number().int().min(1),
  /** "Prof. Lia · atualizada em 02/12". */
  autoria: z.string(),
});
export type ResumoDaFicha = z.infer<typeof ResumoDaFicha>;

/** Versões do treino (PRD · WOD do dia). */
export const VersaoDoTreino = z.enum(['rx', 'scaled', 'iniciante']);
export type VersaoDoTreino = z.infer<typeof VersaoDoTreino>;

/** Como o resultado do WOD é medido: tempo (menor é melhor) ou volume (maior é melhor). */
export const TipoDeResultado = z.enum(['tempo', 'rounds', 'carga', 'reps', 'nenhum']);
export type TipoDeResultado = z.infer<typeof TipoDeResultado>;

/** Bloco do treino: aquecimento, força, WOD, acessório. */
export const BlocoDoTreino = z.object({
  id: Id,
  /** "A · AQUECIMENTO · 10 MIN". */
  titulo: z.string(),
  texto: z.string().nullable(),
  /** Força em porcentagem do 1RM: a tela mostra a carga a partir do seu recorde. */
  carga: z
    .object({
      movimento: z.string(),
      porcentagem: z.number().min(1).max(120),
      /** Seu 1RM no movimento; null se você ainda não registrou. */
      umRmKg: z.number().positive().nullable(),
    })
    .nullable(),
  /** Bloco principal: "21 · 15 · 9" e os movimentos de cada versão. */
  esquema: z.string().nullable(),
  versoes: z.record(VersaoDoTreino, z.array(z.string())).nullable(),
});
export type BlocoDoTreino = z.infer<typeof BlocoDoTreino>;

/** WOD completo de um dia e tipo de aula. */
export const WodDoDia = z.object({
  data: DataISO,
  modalidadeId: Id,
  /** "FOR TIME · CAP 12". */
  formato: z.string(),
  /** Nome do benchmark (Fran, Grace): o resultado vira recorde. */
  benchmark: z.string().nullable(),
  resultado: z.object({
    tipo: TipoDeResultado,
    capMin: z.number().int().positive().nullable(),
    /** Repetições do WOD inteiro, para quem estoura o cap. */
    totalReps: z.number().int().positive().nullable(),
    /** Movimento que pede a carga usada ("Thruster"). */
    movimentoDeCarga: z.string().nullable(),
  }),
  blocos: z.array(BlocoDoTreino).min(1),
});
export type WodDoDia = z.infer<typeof WodDoDia>;

/** O que o aluno manda ao registrar o resultado. */
export const EntradaDeResultado = z
  .object({
    versao: VersaoDoTreino,
    capEstourado: z.boolean(),
    /** Tempo em segundos (WOD por tempo, sem estourar o cap). */
    tempoSeg: z.number().int().positive().nullable(),
    /** Rounds completos (AMRAP). */
    rounds: z.number().int().min(0).nullable(),
    /** Repetições (extras do AMRAP, feitas no cap ou WOD de reps). */
    reps: z.number().int().min(0).nullable(),
    cargaKg: z.number().positive().max(500).nullable(),
    esforco: z.number().int().min(1).max(10).nullable(),
    nota: z.string().max(280),
  })
  .refine(
    (r) =>
      r.capEstourado ||
      r.tempoSeg !== null ||
      r.rounds !== null ||
      r.reps !== null ||
      r.cargaKg !== null,
    {
      message: 'Preencha o resultado.',
      path: ['tempoSeg'],
    },
  );
export type EntradaDeResultado = z.infer<typeof EntradaDeResultado>;

export const ResultadoDoWod = z.object({
  id: Id,
  aulaId: Id,
  data: DataISO,
  versao: VersaoDoTreino,
  capEstourado: z.boolean(),
  tempoSeg: z.number().int().positive().nullable(),
  rounds: z.number().int().min(0).nullable(),
  reps: z.number().int().min(0).nullable(),
  cargaKg: z.number().positive().nullable(),
  esforco: z.number().int().min(1).max(10).nullable(),
  nota: z.string(),
  registradoEm: DataHoraISO,
});
export type ResultadoDoWod = z.infer<typeof ResultadoDoWod>;

/** Linha do quadro da turma. `marca` já vem formatada: "07:42", "CAP + 6", "8 + 12". */
export const LinhaDaTurma = z.object({
  posicao: z.number().int().min(1),
  nome: z.string(),
  versao: VersaoDoTreino,
  marca: z.string(),
  voce: z.boolean(),
});
export type LinhaDaTurma = z.infer<typeof LinhaDaTurma>;

/** Resultados de uma aula: o WOD, o seu (se registrou), o quadro e o recorde batido. */
export const ResultadosDaAula = z.object({
  aulaId: Id,
  inicio: DataHoraISO,
  wod: WodDoDia.nullable(),
  meu: ResultadoDoWod.nullable(),
  turma: z.array(LinhaDaTurma),
  /** Comparação com o recorde do benchmark, quando o WOD é um. */
  recorde: z
    .object({ novo: z.boolean(), anterior: z.number().nullable(), anteriorEm: DataISO.nullable() })
    .nullable(),
});
export type ResultadosDaAula = z.infer<typeof ResultadosDaAula>;

export const CategoriaDeRecorde = z.enum(['forca', 'lpo', 'ginastica', 'benchmark']);
export type CategoriaDeRecorde = z.infer<typeof CategoriaDeRecorde>;

/** kg; reps; tempo em segundos (menor é melhor); rounds. */
export const UnidadeDeRecorde = z.enum(['kg', 'reps', 'tempo', 'rounds']);
export type UnidadeDeRecorde = z.infer<typeof UnidadeDeRecorde>;

export const Recorde = z.object({
  id: Id,
  movimento: z.string().min(1),
  categoria: CategoriaDeRecorde,
  unidade: UnidadeDeRecorde,
  valor: z.number().positive(),
  data: DataISO,
  /** Recorde anterior no mesmo movimento; null no primeiro registro. */
  anterior: z.number().positive().nullable(),
});
export type Recorde = z.infer<typeof Recorde>;

export const NovoRecorde = z.object({
  movimento: z.string().trim().min(2, 'Escreva o movimento.').max(40),
  categoria: CategoriaDeRecorde,
  unidade: UnidadeDeRecorde,
  valor: z.number({ error: 'Escreva o valor.' }).positive('Escreva o valor.'),
});
export type NovoRecorde = z.infer<typeof NovoRecorde>;

/** Exercício da ficha individual (academia). */
export const ExercicioDaFicha = z.object({
  id: Id,
  nome: z.string(),
  /** "Banco 3 · desça até tocar o peito". */
  dica: z.string().nullable(),
  series: z.number().int().min(1).max(10),
  /** "10" ou "até a falha". */
  repeticoes: z.string(),
  cargaKg: z.number().positive().nullable(),
  descansoSeg: z.number().int().min(0),
});
export type ExercicioDaFicha = z.infer<typeof ExercicioDaFicha>;

export const FichaCompleta = ResumoDaFicha.omit({ exercicios: true }).extend({
  itens: z.array(ExercicioDaFicha).min(1),
});
export type FichaCompleta = z.infer<typeof FichaCompleta>;

/** Treino da ficha em andamento: séries feitas e carga usada por exercício. */
export const ExecucaoDaFicha = z.object({
  fichaId: Id,
  data: DataISO,
  comecouEm: DataHoraISO,
  feitas: z.record(Id, z.number().int().min(0)),
  cargas: z.record(Id, z.number().positive()),
  concluidaEm: DataHoraISO.nullable(),
});
export type ExecucaoDaFicha = z.infer<typeof ExecucaoDaFicha>;

/** Tela Treino (box): o WOD de um tipo de aula no dia, a sua aula e a turma que já treinou. */
export const TreinoDeHoje = z.object({
  wod: WodDoDia,
  /** Sua aula do dia nesse tipo (check-in feito); `podeRegistrar` depois que a aula começa. */
  minhaAula: z
    .object({
      aulaId: Id,
      inicio: DataHoraISO,
      podeRegistrar: z.boolean(),
      registrado: z.boolean(),
    })
    .nullable(),
  /** Turma anterior do dia com resultados (ex.: a das 07:00): os 3 primeiros. */
  turmaAnterior: z
    .object({ inicio: DataHoraISO, total: z.number().int().min(0), linhas: z.array(LinhaDaTurma) })
    .nullable(),
});
export type TreinoDeHoje = z.infer<typeof TreinoDeHoje>;
