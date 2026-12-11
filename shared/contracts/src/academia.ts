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

/** Arquivo servido pelo app (`/marcas/...`) ou por um storage (`https://`). */
export const UrlArquivo = z.string().regex(/^(\/|https:\/\/)/, 'endereço de arquivo inválido');
export type UrlArquivo = z.infer<typeof UrlArquivo>;

/** Ponto de giro em % da imagem: "43.58%". */
const Percentual = z.string().regex(/^\d{1,3}(\.\d+)?%$/);
export const Pivo = z.object({ x: Percentual, y: Percentual });

/**
 * Logo cortada em três camadas do mesmo tamanho para bater asas (ADR 0023): as asas giram a
 * partir do ombro e o corpo fica por cima.
 */
export const CamadasAsas = z.object({
  asaEsquerda: UrlArquivo,
  asaDireita: UrlArquivo,
  corpo: UrlArquivo,
  proporcao: z.object({
    largura: z.number().int().positive(),
    altura: z.number().int().positive(),
  }),
  pivoAsaEsquerda: Pivo,
  pivoAsaDireita: Pivo,
});
export type CamadasAsas = z.infer<typeof CamadasAsas>;

/** Textura da marca (fogo, pedra ou uma enviada pela academia). */
export const Textura = z.object({
  id: z.string().min(1),
  nome: z.string().min(1),
  url: UrlArquivo,
  /** Veio com a marca; a enviada pelo dono é `false`. */
  padrao: z.boolean(),
});
export type Textura = z.infer<typeof Textura>;

/** Ids das texturas que a abertura e a entrada usam por padrão. */
export const TEXTURA_PEDRA = 'pedra-vulcanica';
export const TEXTURA_FOGO = 'fogo';

/** Versões da logo oficial. Todas saem dela; nenhuma é redesenhada (ADR 0023). */
export const LogosDaMarca = z.object({
  /** Colorida, para fundo escuro: abertura e tela de entrada. */
  oficial: UrlArquivo,
  /** Topo do app e do painel. */
  horizontal: UrlArquivo,
  /** Só o símbolo: carregando e transição. */
  simbolo: UrlArquivo,
  prata: UrlArquivo.optional(),
  vermelha: UrlArquivo.optional(),
  fundoClaro: UrlArquivo.optional(),
});
export type LogosDaMarca = z.infer<typeof LogosDaMarca>;

/** Ícones do app instalado, prontos e sem corte (ADR 0005). Sem eles, o app gera com a sigla. */
export const IconesDaMarca = z.object({
  favicon: UrlArquivo,
  favicon32: UrlArquivo,
  png192: UrlArquivo,
  png512: UrlArquivo,
  maskable512: UrlArquivo,
  apple180: UrlArquivo,
});
export type IconesDaMarca = z.infer<typeof IconesDaMarca>;

/**
 * Fundo da tela de abertura: a cor da marca, uma cor sólida, um gradiente de duas cores, uma
 * textura da marca (pedra) ou uma foto do box (ADR 0022 e 0023).
 */
export const FundoDaAbertura = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('marca') }),
  z.object({ tipo: z.literal('cor'), cor: Hex }),
  z.object({
    tipo: z.literal('gradiente'),
    de: Hex,
    ate: Hex,
    direcao: z.enum(['vertical', 'diagonal']),
  }),
  z.object({ tipo: z.literal('textura'), textura: z.string().min(1) }),
  z.object({ tipo: z.literal('foto'), url: UrlArquivo }),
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

/**
 * Logo da abertura: o símbolo (sigla), uma imagem enviada pela academia ou a logo oficial da
 * marca (`logos.oficial`, com as camadas para bater asas).
 */
export const LogoDaAbertura = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('simbolo') }),
  z.object({ tipo: z.literal('imagem'), url: UrlArquivo }),
  z.object({ tipo: z.literal('oficial') }),
]);
export type LogoDaAbertura = z.infer<typeof LogoDaAbertura>;

/** Como a logo oficial entra na abertura (ADR 0023). */
export const ANIMACOES_DO_LOGO = ['bater-asas', 'acender', 'sem-movimento'] as const;
export const AnimacaoDoLogo = z.enum(ANIMACOES_DO_LOGO);
export type AnimacaoDoLogo = z.infer<typeof AnimacaoDoLogo>;

/** Tela de abertura (splash) do app, editada no painel Marca. Opcional: sem ela, vale o padrão. */
export const AberturaDaMarca = z.object({
  fundo: FundoDaAbertura,
  logo: LogoDaAbertura,
  animacao: AnimacaoDaAbertura,
  /** Nome da academia embaixo do símbolo. */
  mostrarNome: z.boolean(),
  velocidade: z.enum(['rapida', 'normal']),
  /** Como a logo oficial entra (só com `logo: 'oficial'`). Sem camadas, vale `acender`. */
  animacaoDoLogo: AnimacaoDoLogo.optional(),
  /** Chama subindo do pé da tela: baixa (56%, sobre a textura) ou alta (82%). */
  fogo: z.enum(['desligado', 'baixo', 'alto']).optional(),
  /** Fagulhas subindo do pé da tela. */
  brasas: z.boolean().optional(),
});
export type AberturaDaMarca = z.infer<typeof AberturaDaMarca>;

export const ABERTURA_PADRAO: AberturaDaMarca = {
  fundo: { tipo: 'marca' },
  logo: { tipo: 'simbolo' },
  animacao: 'chama',
  mostrarNome: true,
  velocidade: 'normal',
};

/** Fundo das boas-vindas e do login (ADR 0023). */
export const EntradaDaMarca = z.object({
  fundo: z.enum(['fogo', 'pedra', 'foto', 'liso']),
  /** Textura no lugar da pedra; sem ela, `pedra-vulcanica`. */
  textura: z.string().min(1).optional(),
  /** Desligado, a chama fica no primeiro quadro. */
  fogoEmMovimento: z.boolean(),
  foto: UrlArquivo.nullable(),
});
export type EntradaDaMarca = z.infer<typeof EntradaDaMarca>;

export const ENTRADA_PADRAO: EntradaDaMarca = {
  fundo: 'liso',
  fogoEmMovimento: true,
  foto: null,
};

/** Comemoração curta (1,2 s) depois de uma ação, por cima da tela (ADR 0023). */
export const TransicaoDaMarca = z.object({
  momentos: z.object({
    depoisDeEntrar: z.boolean(),
    depoisDoCheckin: z.boolean(),
    aoSalvarResultado: z.boolean(),
  }),
  estilo: z.enum(['simbolo-voando', 'foto', 'so-texto']),
  foto: UrlArquivo.nullable(),
});
export type TransicaoDaMarca = z.infer<typeof TransicaoDaMarca>;

export const TRANSICAO_PADRAO: TransicaoDaMarca = {
  momentos: { depoisDeEntrar: true, depoisDoCheckin: true, aoSalvarResultado: false },
  estilo: 'so-texto',
  foto: null,
};

/** Ícone das esperas: o símbolo batendo asas ou só o esqueleto da plataforma. */
export const CarregandoDaMarca = z.enum(['simbolo', 'padrao']);
export type CarregandoDaMarca = z.infer<typeof CarregandoDaMarca>;

/** Marca da academia: o que o dono escolhe no painel Marca. */
export const Marca = z
  .object({
    nome: z.string().min(1),
    /** Nome curto do ícone instalado, até 12 caracteres. */
    nomeCurto: z.string().min(1).max(12),
    /** Sigla do símbolo: UB. */
    sigla: z.string().min(1).max(3),
    unidade: z.string(),
    cidade: z.string(),
    /** Frase da abertura, sempre em caixa alta na tela. */
    frase: z.string().max(32),
    corPrincipal: Hex,
    corSecundaria: Hex.optional(),
    tema: Tema,
    cantos: Cantos,
    abertura: AberturaDaMarca.optional(),
    logos: LogosDaMarca.optional(),
    /** Logo oficial em camadas: abertura. */
    camadasAsas: CamadasAsas.optional(),
    /** Só o símbolo em camadas: carregando e transição. */
    camadasSimbolo: CamadasAsas.optional(),
    texturas: z.array(Textura).optional(),
    entrada: EntradaDaMarca.optional(),
    transicao: TransicaoDaMarca.optional(),
    carregando: CarregandoDaMarca.optional(),
    icones: IconesDaMarca.optional(),
  })
  .superRefine((m, ctx) => {
    for (const p of problemasDaMarca(m)) ctx.addIssue({ code: 'custom', ...p });
  });
export type Marca = z.infer<typeof Marca>;

type CamposDaMarca = Pick<
  Marca,
  | 'abertura'
  | 'logos'
  | 'camadasAsas'
  | 'camadasSimbolo'
  | 'texturas'
  | 'entrada'
  | 'transicao'
  | 'carregando'
>;

/** Combinações que a marca não aceita (ADR 0023): cada uma com o campo e o motivo. */
export function problemasDaMarca(m: CamposDaMarca): { path: string[]; message: string }[] {
  const problemas: { path: string[]; message: string }[] = [];
  const texturas = new Set((m.texturas ?? []).map((t) => t.id));
  const a = m.abertura;
  if (a?.logo.tipo === 'oficial' && !m.logos)
    problemas.push({ path: ['abertura', 'logo'], message: 'Envie a logo oficial antes.' });
  if (a?.animacaoDoLogo === 'bater-asas' && !m.camadasAsas)
    problemas.push({
      path: ['abertura', 'animacaoDoLogo'],
      message: 'Bater asas precisa das camadas da logo.',
    });
  if (a?.fundo.tipo === 'textura' && !texturas.has(a.fundo.textura))
    problemas.push({ path: ['abertura', 'fundo'], message: 'Essa textura não está na marca.' });
  if (m.entrada?.textura && !texturas.has(m.entrada.textura))
    problemas.push({ path: ['entrada', 'textura'], message: 'Essa textura não está na marca.' });
  if (m.entrada?.fundo === 'foto' && !m.entrada.foto)
    problemas.push({ path: ['entrada', 'foto'], message: 'Envie a foto do box.' });
  if (m.transicao?.estilo === 'foto' && !m.transicao.foto)
    problemas.push({ path: ['transicao', 'foto'], message: 'Envie a foto do box.' });
  if (m.transicao?.estilo === 'simbolo-voando' && !m.camadasSimbolo)
    problemas.push({
      path: ['transicao', 'estilo'],
      message: 'O símbolo voando precisa das camadas do símbolo.',
    });
  if (m.carregando === 'simbolo' && !m.camadasSimbolo)
    problemas.push({
      path: ['carregando'],
      message: 'O carregando com o símbolo precisa das camadas do símbolo.',
    });
  return problemas;
}

export const aberturaDaMarca = (marca: Pick<Marca, 'abertura'>): AberturaDaMarca =>
  marca.abertura ?? ABERTURA_PADRAO;

/** Animação efetiva da logo oficial: sem camadas, bater asas cai em acender. */
export const animacaoDoLogo = (marca: Pick<Marca, 'abertura' | 'camadasAsas'>): AnimacaoDoLogo => {
  const a = aberturaDaMarca(marca).animacaoDoLogo ?? 'acender';
  return a === 'bater-asas' && !marca.camadasAsas ? 'acender' : a;
};

export const entradaDaMarca = (marca: Pick<Marca, 'entrada'>): EntradaDaMarca =>
  marca.entrada ?? ENTRADA_PADRAO;

export const transicaoDaMarca = (marca: Pick<Marca, 'transicao'>): TransicaoDaMarca =>
  marca.transicao ?? TRANSICAO_PADRAO;

/** Sem as camadas do símbolo, vale o esqueleto da plataforma. */
export const carregandoDaMarca = (
  marca: Pick<Marca, 'carregando' | 'camadasSimbolo'>,
): CarregandoDaMarca =>
  marca.carregando === 'simbolo' && marca.camadasSimbolo ? 'simbolo' : 'padrao';

/** Textura da marca pelo id; `undefined` se a academia não tiver. */
export const texturaDaMarca = (marca: Pick<Marca, 'texturas'>, id: string): Textura | undefined =>
  marca.texturas?.find((t) => t.id === id);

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
