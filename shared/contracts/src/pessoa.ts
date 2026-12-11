import { z } from 'zod';
import { Id } from './comum';

/** Perfis dentro de uma academia. */
export const PerfilAcademia = z.enum(['aluno', 'professor', 'recepcao', 'dono']);
export type PerfilAcademia = z.infer<typeof PerfilAcademia>;

/** Perfil da plataforma. */
export const PerfilPlataforma = z.enum(['superadmin']);
export type PerfilPlataforma = z.infer<typeof PerfilPlataforma>;

export const Perfil = z.union([PerfilAcademia, PerfilPlataforma]);
export type Perfil = z.infer<typeof Perfil>;

/** Cor de avatar da plataforma (avatar-1 a avatar-6). */
/** Um dos seis tons de avatar da plataforma (`avatar-1` a `avatar-6`). */
export const CorAvatar = z.literal([1, 2, 3, 4, 5, 6]);
export type CorAvatar = z.infer<typeof CorAvatar>;

/** Conta de uma pessoa numa academia. E-mail e celular são únicos só dentro da academia (ADR 0004). */
export const Usuario = z.object({
  id: Id,
  academiaId: Id,
  nome: z.string().min(1),
  apelido: z.string().min(1),
  iniciais: z.string().min(1).max(3),
  email: z.email(),
  /** Só dígitos, com DDD: 11987654321. */
  celular: z.string().regex(/^\d{10,11}$/),
  perfis: z.array(PerfilAcademia).min(1),
  corAvatar: CorAvatar,
  foto: z.string().optional(),
});
export type Usuario = z.infer<typeof Usuario>;

/** Conta da plataforma (super-admin), separada das contas de academia. */
export const ContaPlataforma = z.object({
  id: Id,
  nome: z.string().min(1),
  iniciais: z.string().min(1).max(3),
  email: z.email(),
  perfis: z.array(PerfilPlataforma).min(1),
});
export type ContaPlataforma = z.infer<typeof ContaPlataforma>;

/** Pessoa numa lista de aula (quem vai, chamada). Só o necessário para mostrar o rosto e o nome. */
export const Participante = z.object({
  id: Id,
  nome: z.string().min(1),
  iniciais: z.string().min(1).max(3),
  corAvatar: CorAvatar,
  foto: z.string().optional(),
  /** Primeira aula na academia: a lista mostra a etiqueta "1ª aula". */
  primeiraAula: z.boolean(),
  /** É a pessoa logada. */
  voce: z.boolean(),
});
export type Participante = z.infer<typeof Participante>;
