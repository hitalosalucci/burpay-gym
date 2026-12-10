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
});
export type Sessao = z.infer<typeof Sessao>;

/** Conteúdo do cookie `burpay_sessao` (assinado). */
export const CookieSessao = z.object({
  contaId: Id,
  academiaId: Id.nullable(),
  perfilAtivo: Perfil,
});
export type CookieSessao = z.infer<typeof CookieSessao>;

export const NOME_COOKIE_SESSAO = 'burpay_sessao';
