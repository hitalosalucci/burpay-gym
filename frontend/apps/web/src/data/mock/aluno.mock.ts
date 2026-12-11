import {
  type Academia,
  type Assinatura,
  type Aula,
  type AulaParaAluno,
  type Checkin,
  type Pagamento,
  type Participante,
} from '@burpay/contracts';
import {
  diaISO,
  emDiaEHora,
  estadoDaAulaParaAluno,
  exigeConfirmacao,
  inicioDaSemana,
  MINUTO,
  posicaoNaFila,
  prazoSemFalta,
  promoverFila,
} from '@burpay/contracts/regras';
import {
  colegasNaAula,
  fixturesPorAcademia,
  lerIdDaAula,
  type DadosDoAluno,
  type FixturesDaAcademia,
} from '@burpay/mocks';
import { agora } from '../relogio';
import { aulaPorId } from './aulas.mock';
import { gravarStore, lerStore } from './infra.mock';
import { lerContaNova } from './conta-nova.mock';
import { formularioDa } from './gestao.mock';

/** Quem está usando o app: academia do endereço e a conta logada. */
export interface ContextoDoAluno {
  academia: Academia;
  contaId: string;
}

export interface LugarNaMinhaFila {
  aulaId: string;
  desde: string;
}

/** O que muda para um aluno no mock, gravado em `burpay:mock:<slug>`. */
export interface EstadoDoAluno {
  checkins: Checkin[];
  fila: LugarNaMinhaFila[];
  avisar: string[];
  confirmadas: string[];
  pagamentos: (Pagamento & { criadoEmReal: number })[];
  assinatura: Assinatura | null;
  meta: number;
}

export function fixturesDa(academia: Academia): FixturesDaAcademia {
  const fx = fixturesPorAcademia[academia.id];
  if (!fx) throw new Error(`Sem fixtures para ${academia.id}`);
  return fx;
}

export function dadosIniciais(academia: Academia, contaId: string): DadosDoAluno | undefined {
  return fixturesDa(academia).alunos.find((a) => a.contaId === contaId);
}

const chaveDoEstado = (contaId: string) => `aluno:${contaId}`;

export function lerEstado(ctx: ContextoDoAluno): EstadoDoAluno {
  return lerStore(ctx.academia.endereco.slug, chaveDoEstado(ctx.contaId), () => {
    const d = dadosIniciais(ctx.academia, ctx.contaId);
    const nova = lerContaNova(ctx.contaId);
    return {
      checkins: d?.checkins ?? [],
      fila: (d?.fila ?? []).map((f) => ({ aulaId: f.aulaId, desde: f.desde })),
      avisar: [],
      confirmadas: [],
      pagamentos: [],
      assinatura: d?.assinatura ?? null,
      meta: d?.meta ?? nova?.meta ?? formularioDa(ctx.academia).metaSugerida,
    };
  });
}

export function gravarEstado(ctx: ContextoDoAluno, estado: EstadoDoAluno): void {
  gravarStore(ctx.academia.endereco.slug, chaveDoEstado(ctx.contaId), estado);
}

export function mudarEstado(
  ctx: ContextoDoAluno,
  mudar: (estado: EstadoDoAluno) => EstadoDoAluno,
): EstadoDoAluno {
  const novo = mudar(lerEstado(ctx));
  gravarEstado(ctx, novo);
  return novo;
}

const ATIVO = new Set(['feito', 'presente']);

/** Meu check-in ativo na aula (feito ou presente). */
export function meuCheckin(estado: EstadoDoAluno, aulaId: string): Checkin | undefined {
  return estado.checkins.find((c) => c.aulaId === aulaId && ATIVO.has(c.status));
}

/** A cada 15 min no relógio simulado, alguém desiste e a fila anda uma vaga. */
const VAGA_ABRE_A_CADA = 15 * MINUTO;

/**
 * Promoção automática da fila (regra pura `promoverFila`). Os outros da fila chegaram antes;
 * cada desistência libera uma vaga. Quem é promovido entra com check-in (origem "fila").
 */
export function aplicarFila(ctx: ContextoDoAluno, estado: EstadoDoAluno): EstadoDoAluno {
  if (!estado.fila.length) return estado;
  const t = agora();
  let mudou = false;
  const fila: LugarNaMinhaFila[] = [];
  const checkins = [...estado.checkins];
  for (const lugar of estado.fila) {
    const aula = aulaPorId(ctx.academia, lugar.aulaId);
    if (!aula) {
      mudou = true;
      continue;
    }
    const liberadas = Math.max(
      0,
      Math.floor((t.getTime() - Date.parse(lugar.desde)) / VAGA_ABRE_A_CADA),
    );
    const outros = Array.from({ length: aula.naFila }, (_, i) => ({
      contaId: `outro-${i}`,
      desde: new Date(Date.parse(lugar.desde) - (aula.naFila - i) * MINUTO).toISOString(),
    }));
    const r = promoverFila(
      { ...aula, ocupadas: Math.max(0, (aula.capacidade ?? 0) - liberadas) },
      [...outros, { contaId: ctx.contaId, desde: lugar.desde }],
      ctx.academia.regras,
      t,
    );
    if (r.promovidos.includes(ctx.contaId)) {
      mudou = true;
      checkins.push({
        id: `ck-${lugar.aulaId}-fila`,
        aulaId: lugar.aulaId,
        contaId: ctx.contaId,
        status: 'feito',
        origem: 'fila',
        avulsa: false,
        criadoEm: t.toISOString(),
      });
    } else {
      fila.push(lugar);
    }
  }
  if (!mudou) return estado;
  const novo = { ...estado, fila, checkins };
  gravarEstado(ctx, novo);
  return novo;
}

/** Lugar na fila: os outros estão na frente; desistências fazem a posição andar. */
export function minhaPosicao(aula: Aula, lugar: LugarNaMinhaFila, contaId: string): number {
  const liberadas = Math.max(
    0,
    Math.floor((agora().getTime() - Date.parse(lugar.desde)) / VAGA_ABRE_A_CADA),
  );
  const outros = Array.from({ length: Math.max(0, aula.naFila - liberadas) }, (_, i) => ({
    contaId: `outro-${i}`,
    desde: new Date(Date.parse(lugar.desde) - (i + 1) * MINUTO).toISOString(),
  }));
  return posicaoNaFila([...outros, { contaId, desde: lugar.desde }], contaId) ?? 1;
}

function participante(
  fx: FixturesDaAcademia,
  p: { id: string; nome: string; iniciais: string; corAvatar: Participante['corAvatar'] },
  voce: boolean,
): Participante {
  return {
    id: p.id,
    nome: p.nome,
    iniciais: p.iniciais,
    corAvatar: p.corAvatar,
    primeiraAula: fx.primeiraAula.includes(p.id),
    voce,
  };
}

/** A aula como o aluno logado vê: estado, janela, fila e quem vai, pelas regras puras. */
export function montarAula(
  ctx: ContextoDoAluno,
  estado: EstadoDoAluno,
  aula: Aula,
  eu: Pick<Participante, 'nome' | 'iniciais' | 'corAvatar'>,
): AulaParaAluno {
  const fx = fixturesDa(ctx.academia);
  const regras = ctx.academia.regras;
  const meu = meuCheckin(estado, aula.id);
  const lugar = estado.fila.find((f) => f.aulaId === aula.id);
  const ocupadas = aula.ocupadas + (meu ? 1 : 0);
  const naFila = aula.naFila + (lugar ? 1 : 0);
  const {
    estado: e,
    abreEm,
    fechaEm,
  } = estadoDaAulaParaAluno({
    aula: { ...aula, ocupadas },
    regras,
    agora: agora(),
    meuCheckin: meu?.status ?? null,
    naFila: !!lugar,
  });
  const colegas = colegasNaAula(
    { ...fx, turma: fx.turma.filter((c) => c.id !== ctx.contaId) },
    aula.id,
    aula.ocupadas,
  );
  const pessoas: Participante[] =
    regras.quemVai === 'fotos'
      ? [
          ...(meu ? [participante(fx, { id: ctx.contaId, ...eu }, true)] : []),
          ...colegas.map((c) => participante(fx, c, false)),
        ]
      : [];
  const exige = exigeConfirmacao(aula, regras);
  return {
    ...aula,
    ocupadas,
    naFila,
    estado: e,
    abreEm: abreEm?.toISOString() ?? null,
    fechaEm: fechaEm.toISOString(),
    cancelarSemFaltaAte: prazoSemFalta(aula, regras).toISOString(),
    posicaoNaFila: lugar ? minhaPosicao(aula, lugar, ctx.contaId) : null,
    avisarAoAbrir: estado.avisar.includes(aula.id),
    entrouPelaFila: meu?.origem === 'fila',
    exigeConfirmacao: exige,
    confirmada: !exige || estado.confirmadas.includes(aula.id),
    quemVai: { modo: regras.quemVai, total: ocupadas, pessoas },
  };
}

/** Check-ins da semana da aula que contam no limite do plano (avulsas não contam). */
/** Outras reservas do aluno no dia da aula (regra "aulas por dia" da academia). */
export function reservasNoDiaDe(estado: EstadoDoAluno, inicioDaAula: string): number {
  const dia = diaISO(inicioDaAula);
  return estado.checkins.filter((c) => ATIVO.has(c.status) && lerIdDaAula(c.aulaId)?.dia === dia)
    .length;
}

export function usadasNaSemanaDe(estado: EstadoDoAluno, referencia: Date | string): number {
  const seg = inicioDaSemana(referencia).getTime();
  const fim = seg + 7 * 24 * 60 * MINUTO;
  return estado.checkins.filter((c) => {
    if (!ATIVO.has(c.status) || c.avulsa) return false;
    const lido = lerIdDaAula(c.aulaId);
    if (!lido) return false;
    const t = emDiaEHora(lido.dia, lido.hora).getTime();
    return t >= seg && t < fim;
  }).length;
}
