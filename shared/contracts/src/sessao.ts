import { z } from 'zod';
import { Id } from './comum';
import { Perfil } from './pessoa';
import { Ajuste, Liberacoes } from './permissoes';

/** Sessão da pessoa logada (numa academia ou na plataforma). */
export const Sessao = z.object({
  contaId: Id,
  /** null para a conta da plataforma (super-admin). */
  academiaId: Id.nullable(),
  nome: z.string(),
  apelido: z.string(),
  iniciais: z.string(),
  corAvatar: z.number().int().min(1).max(6),
  perfis: z.array(Perfil).min(1),
  perfilAtivo: Perfil,
  liberacoes: Liberacoes.optional(),
  excecoes: Ajuste.optional(),
  /** Primeira entrada do aluno: falta escolher como ser chamado (onboarding). */
  boasVindasPendente: z.boolean().optional(),
});
export type Sessao = z.infer<typeof Sessao>;

/** Como o aluno quer ser chamado no app: nome ou apelido. */
export const Apelido = z
  .string()
  .trim()
  .min(2, 'Use pelo menos 2 letras.')
  .max(16, 'Use até 16 letras.')
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u, 'Use letras, números e espaço.');
export type Apelido = z.infer<typeof Apelido>;

/** Conteúdo do cookie `burpay_sessao` (assinado). */
export const CookieSessao = z.object({
  contaId: Id,
  academiaId: Id.nullable(),
  perfilAtivo: Perfil,
});
export type CookieSessao = z.infer<typeof CookieSessao>;

export const NOME_COOKIE_SESSAO = 'burpay_sessao';
