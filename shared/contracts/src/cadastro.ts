import { z } from 'zod';
import { DataISO, Id } from './comum';
import { Periodo } from './plano';
import { cpfValido } from './regras/documentos';

/** Campo extra que o dono monta no painel Formulário (PRD · Onboarding). */
export const TipoCampoExtra = z.enum([
  'texto',
  'texto_longo',
  'numero',
  'escolha',
  'multipla',
  'sim_nao',
]);
export type TipoCampoExtra = z.infer<typeof TipoCampoExtra>;

export const CampoExtra = z.object({
  id: Id,
  rotulo: z.string().min(1),
  tipo: TipoCampoExtra,
  obrigatorio: z.boolean(),
  opcoes: z.array(z.string().min(1)),
  ajuda: z.string().optional(),
});
export type CampoExtra = z.infer<typeof CampoExtra>;

export const FormularioCadastro = z.object({
  academiaId: Id,
  pedirNascimento: z.boolean(),
  pedirContatoEmergencia: z.boolean(),
  pedirSaude: z.boolean(),
  /** Meta semanal sugerida no passo da meta. */
  metaSugerida: z.number().int().min(1).max(7),
  campos: z.array(CampoExtra),
});
export type FormularioCadastro = z.infer<typeof FormularioCadastro>;

const soDigitos = (s: string) => s.replace(/\D/g, '');

/** Passo 1: conta. Mensagens de erro em português (ADR 0018). */
export const ContaNova = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Escreva seu nome completo.')
    .refine((n) => n.split(/\s+/).length >= 2, 'Escreva nome e sobrenome.'),
  celular: z
    .string()
    .transform(soDigitos)
    .pipe(z.string().regex(/^\d{10,11}$/, 'Celular com DDD: (11) 98765-4321.')),
  email: z.email('Confira o e-mail.'),
});
export type ContaNova = z.infer<typeof ContaNova>;

export const RespostaExtra = z.union([z.string(), z.array(z.string()), z.boolean()]);
export type RespostaExtra = z.infer<typeof RespostaExtra>;

/** Passo 3: dados pessoais e perguntas da academia. */
export const DadosPessoais = z.object({
  nascimento: DataISO.nullable(),
  cpf: z.string().transform(soDigitos).refine(cpfValido, 'Confira o CPF.'),
  emergencia: z
    .object({ nome: z.string().trim(), celular: z.string().transform(soDigitos) })
    .nullable(),
  respostas: z.record(z.string(), RespostaExtra),
});
export type DadosPessoais = z.infer<typeof DadosPessoais>;

/** Passo 5: saúde (PAR-Q) e termos. */
export const SaudeETermos = z.object({
  respostas: z.array(z.boolean()),
  aceitouTermos: z.literal(true, 'Aceite os termos para seguir.'),
});
export type SaudeETermos = z.infer<typeof SaudeETermos>;

export const EscolhaDePlano = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('app'), planoId: Id, periodo: Periodo }),
  z.object({ tipo: z.literal('recepcao') }),
]);
export type EscolhaDePlano = z.infer<typeof EscolhaDePlano>;

export const PassoCadastro = z.enum([
  'conta',
  'codigo',
  'dados',
  'meta',
  'saude',
  'plano',
  'pagamento',
  'notificacoes',
  'pronto',
]);
export type PassoCadastro = z.infer<typeof PassoCadastro>;

/** Cadastro em andamento. Sair no meio salva; o próximo acesso retoma do mesmo passo. */
export const RascunhoCadastro = z.object({
  passo: PassoCadastro,
  conviteCodigo: z.string().nullable(),
  conta: ContaNova.nullable(),
  celularConfirmado: z.boolean(),
  dados: DadosPessoais.nullable(),
  meta: z.number().int().min(1).max(7).nullable(),
  saude: z.object({ respostas: z.array(z.boolean()), aceitouTermos: z.boolean() }).nullable(),
  plano: EscolhaDePlano.nullable(),
});
export type RascunhoCadastro = z.infer<typeof RascunhoCadastro>;

/** Convite da equipe: abre o cadastro com dados prontos (PRD · Portas de entrada). */
export const Convite = z.object({
  codigo: z.string().min(4),
  academiaId: Id,
  nome: z.string().min(1),
  celular: z.string().regex(/^\d{10,11}$/),
  email: z.email().nullable(),
  plano: z.object({ planoId: Id, periodo: Periodo }).nullable(),
  primeiraAulaId: Id.nullable(),
  convidadoPor: z.object({ apelido: z.string(), papel: z.enum(['recepcao', 'professor', 'dono']) }),
  validoAte: DataISO,
});
export type Convite = z.infer<typeof Convite>;
