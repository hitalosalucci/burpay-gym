import { z } from 'zod';
import { DataISO, Id } from './comum';

/** Níveis nas cores das anilhas (verde 10 kg, amarela 15, azul 20, vermelha 25). */
export const NivelDeConquista = z.enum(['verde', 'amarelo', 'azul', 'vermelho']);
export type NivelDeConquista = z.infer<typeof NivelDeConquista>;

export const GrupoDeConquista = z.enum([
  'aulas',
  'sequencia',
  'casa',
  'treino',
  'rotina',
  'comunidade',
]);
export type GrupoDeConquista = z.infer<typeof GrupoDeConquista>;

export const Conquista = z.object({
  id: Id,
  grupo: GrupoDeConquista,
  nivel: NivelDeConquista,
  /** Número grande na anilha: "50". */
  marco: z.string(),
  /** Unidade embaixo do número: "AULAS". */
  unidade: z.string(),
  /** Rótulo curto na grade: "50 aulas". */
  rotulo: z.string(),
  desbloqueada: z.boolean(),
  progresso: z.object({ atual: z.number().int().min(0), alvo: z.number().int().min(1) }),
});
export type Conquista = z.infer<typeof Conquista>;

export const LinhaDoRanking = z.object({
  posicao: z.number().int().min(1),
  nome: z.string(),
  presencas: z.number().int().min(0),
  voce: z.boolean(),
});
export type LinhaDoRanking = z.infer<typeof LinhaDoRanking>;

/** Tela Evolução (PRD · Frequência e gamificação). */
export const Evolucao = z.object({
  sequencia: z.number().int().min(0),
  recordeDeSequencia: z.number().int().min(0),
  aulasNoAno: z.number().int().min(0),
  ano: z.number().int(),
  /** Mês corrente contra a meta (meta × semanas do mês). */
  mes: z.object({ feitos: z.number().int().min(0), meta: z.number().int().min(0) }),
  /** Dias treinados nas últimas 26 semanas, para o mapa. */
  diasTreinados: z.array(DataISO),
  /** null quando a academia desliga as conquistas. */
  conquistas: z.array(Conquista).nullable(),
  /** null quando a academia desliga o ranking. */
  ranking: z.array(LinhaDoRanking).nullable(),
  recordes: z.number().int().min(0),
  /** Horários em que você mais treina: "07:00". */
  horarios: z.array(z.string()),
});
export type Evolucao = z.infer<typeof Evolucao>;
