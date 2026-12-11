import { z } from 'zod';
import { Centavos, DataHoraISO, DataISO, Id, Slug } from './comum';
import { Hex, ModoEndereco, TipoAcademia, slugReservado } from './academia';
import { cnpjValido } from './regras/documentos';

/**
 * Painel da plataforma (super-admin, PRD · Painel da plataforma). Preço das faixas e meio de
 * cobrança das academias seguem em aberto no PRD: valores ficam `null` e a tela mostra colchetes.
 */

/** Situação comercial da academia (PRD): teste, ativa, suspensa, cancelada; mais a implantação. */
export const SituacaoNaPlataforma = z.enum([
  'implantacao',
  'teste',
  'ativa',
  'suspensa',
  'cancelada',
]);
export type SituacaoNaPlataforma = z.infer<typeof SituacaoNaPlataforma>;

/** Faixa da Burpay por alunos ativos. Limites e preços em aberto no PRD. */
export const FaixaDaPlataforma = z.enum(['A', 'B', 'C']);
export type FaixaDaPlataforma = z.infer<typeof FaixaDaPlataforma>;

export const MercadoPagoDaAcademia = z.enum(['conectado', 'pendente', 'manual']);
export type MercadoPagoDaAcademia = z.infer<typeof MercadoPagoDaAcademia>;

export const AcademiaNaPlataforma = z.object({
  id: Id,
  nome: z.string(),
  sigla: z.string(),
  cidade: z.string(),
  tipo: TipoAcademia,
  faixa: FaixaDaPlataforma,
  slug: Slug,
  codigo: z.string(),
  modo: ModoEndereco,
  corPrincipal: Hex,
  alunos: z.number().int().min(0),
  /** Check-ins por semana, das 8 últimas (a mais antiga primeiro). */
  checkinsPorSemana: z.array(z.number().int().min(0)).length(8),
  mercadoPago: MercadoPagoDaAcademia,
  situacao: SituacaoNaPlataforma,
  /** Fim do período de teste, quando em teste. */
  testeAte: DataISO.nullable(),
  /** Dias de atraso da fatura em aberto; 0 sem atraso. */
  diasDeAtraso: z.number().int().min(0),
  dono: z.object({ nome: z.string(), email: z.email() }),
  criadaEm: DataHoraISO,
  /** Existe no app (abre no endereço). As criadas no painel ficam em implantação até o backend. */
  noApp: z.boolean(),
});
export type AcademiaNaPlataforma = z.infer<typeof AcademiaNaPlataforma>;

export const ResumoDaPlataforma = z.object({
  ativas: z.number().int().min(0),
  novasNoMes: z.number().int().min(0),
  emImplantacao: z.number().int().min(0),
  alunos: z.number().int().min(0),
  checkinsNaSemana: z.number().int().min(0),
  mercadoPagoConectado: z.number().int().min(0),
  soBaixaManual: z.number().int().min(0),
});
export type ResumoDaPlataforma = z.infer<typeof ResumoDaPlataforma>;

/** Código do box para a busca: 3 a 8 letras ou números, em maiúsculas (ADR 0004). */
export const CodigoDoBox = z
  .string()
  .trim()
  .transform((s) => s.toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9]{3,8}$/, 'Use de 3 a 8 letras ou números.'));

/** Formulário "Nova academia" (F12), em 5 etapas. */
export const NovaAcademia = z.object({
  razaoSocial: z.string().trim().min(3, 'Escreva a razão social.').max(120),
  cnpj: z
    .string()
    .transform((s) => s.replace(/\D/g, ''))
    .refine(cnpjValido, 'Confira o CNPJ.'),
  nome: z.string().trim().min(2, 'Escreva o nome que aparece no app.').max(40),
  donoNome: z
    .string()
    .trim()
    .refine((n) => n.split(/\s+/).length >= 2, 'Escreva nome e sobrenome.'),
  donoEmail: z.email('Confira o e-mail.'),
  tipo: TipoAcademia,
  unidade: z.string().trim().min(2, 'Escreva a primeira unidade.').max(60),
  cidade: z.string().trim().min(2, 'Escreva a cidade.').max(60),
  slug: Slug.refine((s) => !slugReservado(s), 'Esse endereço é reservado. Escolha outro.'),
  modo: ModoEndereco,
  codigo: CodigoDoBox,
  faixa: FaixaDaPlataforma,
  corPrincipal: Hex,
});
export type NovaAcademia = z.input<typeof NovaAcademia>;

export const SituacaoDaFatura = z.enum(['paga', 'aberta', 'atrasada', 'teste']);
export type SituacaoDaFatura = z.infer<typeof SituacaoDaFatura>;

export const FaturaDaPlataforma = z.object({
  id: Id,
  academiaId: Id,
  academia: z.string(),
  faixa: FaixaDaPlataforma,
  alunos: z.number().int().min(0),
  vencimento: DataISO,
  /** Valor em aberto no PRD: `null` até a decisão de preço. */
  valorCentavos: Centavos.nullable(),
  situacao: SituacaoDaFatura,
  diasDeAtraso: z.number().int().min(0),
  /** Última cobrança reenviada pela equipe. */
  cobradaEm: DataHoraISO.nullable(),
});
export type FaturaDaPlataforma = z.infer<typeof FaturaDaPlataforma>;

export const CobrancaDaPlataforma = z.object({
  mes: DataISO,
  faturas: z.array(FaturaDaPlataforma),
});
export type CobrancaDaPlataforma = z.infer<typeof CobrancaDaPlataforma>;

export const EstadoDoServico = z.enum(['ok', 'lento', 'fora']);
export type EstadoDoServico = z.infer<typeof EstadoDoServico>;

export const AcessoAssistido = z.discriminatedUnion('estado', [
  z.object({ estado: z.literal('nenhum') }),
  z.object({ estado: z.literal('pedido'), pedidoEm: DataHoraISO }),
  z.object({ estado: z.literal('ativo'), ate: DataHoraISO }),
]);
export type AcessoAssistido = z.infer<typeof AcessoAssistido>;

export const ChamadoDeSuporte = z.object({
  id: Id,
  academiaId: Id,
  academia: z.string(),
  assunto: z.string(),
  prioridade: z.enum(['alta', 'normal', 'baixa']),
  responderAte: DataHoraISO,
  /** Pede ajuda na conta da academia: pede acesso assistido. Senão, só responder. */
  precisaDeAcesso: z.boolean(),
  acesso: AcessoAssistido,
  respondido: z.boolean(),
});
export type ChamadoDeSuporte = z.infer<typeof ChamadoDeSuporte>;

export const SaudeDaPlataforma = z.object({
  servicos: z.array(z.object({ nome: z.string(), estado: EstadoDoServico, detalhe: z.string() })),
  chamados: z.array(ChamadoDeSuporte),
  incidentes: z.array(
    z.object({
      id: Id,
      inicio: DataHoraISO,
      /** Minutos até resolver; `null` em andamento. */
      resolvidoEmMin: z.number().int().min(0).nullable(),
      titulo: z.string(),
      texto: z.string(),
    }),
  ),
});
export type SaudeDaPlataforma = z.infer<typeof SaudeDaPlataforma>;
