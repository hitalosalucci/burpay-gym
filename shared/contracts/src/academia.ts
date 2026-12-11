import { z } from 'zod';
import { Centavos, DataISO, HoraMinuto, Id, Slug } from './comum';
import { Liberacoes } from './permissoes';

/** Slugs que nunca podem ser academia (ADR 0003). Os antigos ficam (ADR 0020). */
export const SLUGS_RESERVADOS = [
  'admin',
  'api',
  'c',
  'entrar',
  'sign-in',
  'sign-up',
  'welcome',
  'invite',
  'install',
  'help',
  'terms',
  'privacy',
  '_next',
  'sw.js',
  'serwist',
  'manifest.webmanifest',
  'static',
  'assets',
  'ajuda',
  'termos',
  'privacidade',
] as const;

export function slugReservado(slug: string): boolean {
  return (SLUGS_RESERVADOS as readonly string[]).includes(slug.toLowerCase());
}

export const ModoEndereco = z.enum(['subdominio', 'caminho']);
export type ModoEndereco = z.infer<typeof ModoEndereco>;

/** Endereço da academia (ADR 0004). */
export const EnderecoAcademia = z.object({
  slug: Slug.refine((s) => !slugReservado(s), 'slug reservado'),
  /** Código curto para a busca no domínio principal: USINA. */
  codigo: z.string().regex(/^[A-Z0-9]{3,8}$/),
  modo: ModoEndereco,
});
export type EnderecoAcademia = z.infer<typeof EnderecoAcademia>;

export const Tema = z.enum(['escuro', 'claro']);
export type Tema = z.infer<typeof Tema>;

export const Cantos = z.enum(['retos', 'suaves', 'arredondados']);
export type Cantos = z.infer<typeof Cantos>;

export const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

/** Fundo da tela de abertura: a cor da marca, uma cor sólida ou um gradiente de duas cores. */
export const FundoDaAbertura = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('marca') }),
  z.object({ tipo: z.literal('cor'), cor: Hex }),
  z.object({
    tipo: z.literal('gradiente'),
    de: Hex,
    ate: Hex,
    direcao: z.enum(['vertical', 'diagonal']),
  }),
]);
export type FundoDaAbertura = z.infer<typeof FundoDaAbertura>;

/** Animação de carregamento da abertura, sempre ligada ao treino. */
export const ANIMACOES_DA_ABERTURA = [
  'chama',
  'anilhas',
  'pulso',
  'cronometro',
  'kettlebell',
  'nenhuma',
] as const;
export const AnimacaoDaAbertura = z.enum(ANIMACOES_DA_ABERTURA);
export type AnimacaoDaAbertura = z.infer<typeof AnimacaoDaAbertura>;

/** Logo da abertura: o símbolo (sigla) ou uma imagem enviada pela academia. */
export const LogoDaAbertura = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('simbolo') }),
  z.object({ tipo: z.literal('imagem'), url: z.string().regex(/^(\/|https:\/\/)/) }),
]);
export type LogoDaAbertura = z.infer<typeof LogoDaAbertura>;

/** Tela de abertura (splash) do app, editada no painel Marca. Opcional: sem ela, vale o padrão. */
export const AberturaDaMarca = z.object({
  fundo: FundoDaAbertura,
  logo: LogoDaAbertura,
  animacao: AnimacaoDaAbertura,
  /** Nome da academia embaixo do símbolo. */
  mostrarNome: z.boolean(),
  velocidade: z.enum(['rapida', 'normal']),
});
export type AberturaDaMarca = z.infer<typeof AberturaDaMarca>;

export const ABERTURA_PADRAO: AberturaDaMarca = {
  fundo: { tipo: 'marca' },
  logo: { tipo: 'simbolo' },
  animacao: 'chama',
  mostrarNome: true,
  velocidade: 'normal',
};

/** Marca da academia: o que o dono escolhe no painel Marca. */
export const Marca = z.object({
  nome: z.string().min(1),
  /** Nome curto do ícone instalado, até 12 caracteres. */
  nomeCurto: z.string().min(1).max(12),
  /** Sigla do símbolo: UB. */
  sigla: z.string().min(1).max(3),
  unidade: z.string(),
  cidade: z.string(),
  frase: z.string(),
  corPrincipal: Hex,
  corSecundaria: Hex.optional(),
  tema: Tema,
  cantos: Cantos,
  abertura: AberturaDaMarca.optional(),
});
export type Marca = z.infer<typeof Marca>;

export const aberturaDaMarca = (marca: Pick<Marca, 'abertura'>): AberturaDaMarca =>
  marca.abertura ?? ABERTURA_PADRAO;

/** Regras da agenda e do check-in, editáveis no painel Regras. */
export const RegrasAgenda = z.object({
  /** Quando o check-in abre. */
  abertura: z.enum(['24h', '2h', 'livre']),
  /** O que o aluno vê de quem vai. */
  quemVai: z.enum(['fotos', 'numero', 'oculto']),
  /** Check-in fecha X min antes da aula. */
  fechaAntesMin: z.number().int().min(0),
  /** Cancelar até X min antes não conta falta. */
  cancelarSemFaltaMin: z.number().int().min(0),
  /** A fila promove até X min antes da aula. */
  promoverFilaAteMin: z.number().int().min(0),
  /** Modo A (check-in vale presença) ou B (professor faz chamada). */
  presenca: z.enum(['checkin', 'chamada']),
  fila: z.boolean(),
  /** Aula avulsa paga por Pix quando o plano está no limite. */
  avulsaPix: z.boolean(),
  /** Confirmação obrigatória na véspera, só nos horários marcados. */
  confirmacaoVespera: z.object({
    ativa: z.boolean(),
    horarios: z.array(HoraMinuto),
    /** Hora da véspera em que sai o aviso. */
    aviso: HoraMinuto,
    /** Hora da véspera em que a confirmação fecha; depois, a vaga vai para a fila. */
    prazo: HoraMinuto,
  }),
  /** Preço da aula avulsa, em centavos (quando `avulsaPix`). */
  precoAvulsaCentavos: Centavos,
  ranking: z.boolean(),
  conquistas: z.boolean(),
  /** Dias de atraso até bloquear o check-in. */
  bloqueioAtrasoDias: z.number().int().min(1),
  /** Meta semanal mínima que o aluno pode escolher. */
  metaMinimaSemanal: z.number().int().min(1).max(7),
  /** Modo B: horas depois do fim da aula para fazer a chamada; depois, "não confirmadas". */
  prazoChamadaHoras: z.number().int().min(1).max(24),
  /** Quantos dias à frente a agenda aparece para o aluno. */
  diasVisiveis: z.number().int().min(3).max(14),
  /** Quantas aulas o aluno reserva no mesmo dia. */
  aulasPorDia: z.number().int().min(1).max(3),
});
export type RegrasAgenda = z.infer<typeof RegrasAgenda>;

export const CorModalidade = z.enum(['accent', 'secondary', 'info']);

export const Modalidade = z.object({
  id: Id,
  nome: z.string().min(1),
  /** Cor da etiqueta: sempre um token, nunca hex. */
  cor: CorModalidade,
});
export type Modalidade = z.infer<typeof Modalidade>;

/** Box de CrossFit (WOD) ou academia (ficha no lugar do WOD). */
export const TipoAcademia = z.enum(['box', 'academia', 'estudio']);
export type TipoAcademia = z.infer<typeof TipoAcademia>;

export const Academia = z.object({
  id: Id,
  tipo: TipoAcademia,
  endereco: EnderecoAcademia,
  marca: Marca,
  regras: RegrasAgenda,
  modalidades: z.array(Modalidade).min(1),
  liberacoes: Liberacoes,
  /** Dias fechados (feriados, recesso): o dia some da agenda e não quebra a sequência. */
  fechamentos: z.array(z.object({ data: DataISO, motivo: z.string().min(1) })),
  contato: z.object({
    endereco: z.string(),
    whatsapp: z.string().optional(),
    instagram: z.string().optional(),
  }),
});
export type Academia = z.infer<typeof Academia>;

/** Dados públicos da academia, usados antes do login (abertura, busca, manifest). */
export const AcademiaPublica = Academia.pick({
  id: true,
  tipo: true,
  endereco: true,
  marca: true,
  contato: true,
});
export type AcademiaPublica = z.infer<typeof AcademiaPublica>;
