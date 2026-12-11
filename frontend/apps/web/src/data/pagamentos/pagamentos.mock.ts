import {
  FalhaApi,
  MESES_DO_PERIODO,
  type MetodoPagamento,
  type Pagamento,
  type Periodo,
  type ReferenciaPagamento,
} from '@burpay/contracts';
import {
  cicloDaAssinatura,
  diaISO,
  emDiaEHora,
  MINUTO,
  planosParaSubir,
  trocaProporcional,
} from '@burpay/contracts/regras';
import { addMonths, format } from 'date-fns';
import { agora } from '../relogio';
import { atrasoSimulado, consumirFalha } from '../mock/infra.mock';
import { lerEstado, mudarEstado, type ContextoDoAluno } from '../mock/aluno.mock';
import { agendaMock, checarPlano, registrarCheckin } from '../agenda/agenda.mock';
import { confirmarInscricao, eventosDo } from '../eventos/eventos.mock';
import type { PagamentosService } from './pagamentos.service';
import { planosDa } from '../mock/gestao.mock';

/** O Pix simulado confirma sozinho depois de alguns segundos, como no protótipo (ADR 0018). */
export const PIX_CONFIRMA_EM_MS = 6000;

/** Diferença proporcional para subir de plano agora (regra pura `trocaProporcional`). */
export function valorDaTroca(ctx: ContextoDoAluno, planoId: string) {
  const { assinatura } = lerEstado(ctx);
  const planos = planosDa(ctx.academia);
  const atual = planos.find((p) => p.id === assinatura?.planoId);
  if (!assinatura || !atual || assinatura.status !== 'ativa') throw new FalhaApi('TROCA_INVALIDA');
  const novo = planosParaSubir(planos, atual, assinatura.periodo).find((p) => p.id === planoId);
  const ciclo = cicloDaAssinatura(assinatura);
  if (!novo || !ciclo) throw new FalhaApi('TROCA_INVALIDA');
  const preco = (p: typeof novo) => p.precos.find((x) => x.periodo === assinatura.periodo)!;
  return {
    novo,
    ...trocaProporcional({
      atualCentavos: preco(atual).totalCentavos,
      novoCentavos: preco(novo).totalCentavos,
      ciclo,
      agora: agora(),
    }),
  };
}

function cobranca(ctx: ContextoDoAluno, ref: ReferenciaPagamento) {
  if (ref.tipo === 'mensalidade') {
    const a = lerEstado(ctx).assinatura;
    if (!a || a.id !== ref.assinaturaId || a.emAbertoCentavos <= 0) {
      throw new FalhaApi('NAO_ENCONTRADO');
    }
    return {
      centavos: a.emAbertoCentavos,
      descricao: 'Mensalidade em aberto',
      validadeMin: 30,
      parcelas: 1,
    };
  }
  if (ref.tipo === 'troca') {
    const t = valorDaTroca(ctx, ref.planoId);
    return {
      centavos: t.hojeCentavos,
      descricao: `Troca para ${t.novo.nome}`,
      validadeMin: 30,
      parcelas: 1,
    };
  }
  if (ref.tipo === 'evento') {
    const evento = eventosDo(ctx).find((e) => e.minhaInscricao?.id === ref.inscricaoId);
    if (!evento) throw new FalhaApi('NAO_ENCONTRADO');
    return {
      centavos: evento.precoCentavos,
      descricao: `Inscrição · ${evento.titulo}`,
      validadeMin: 30,
      parcelas: 1,
    };
  }
  if (ref.tipo === 'avulsa') {
    return {
      centavos: ctx.academia.regras.precoAvulsaCentavos,
      descricao: 'Aula avulsa',
      validadeMin: 15,
      parcelas: 1,
    };
  }
  const plano = planosDa(ctx.academia).find((p) => p.id === ref.planoId);
  const preco = plano?.precos.find((p) => p.periodo === ref.periodo);
  if (!plano || !preco) throw new FalhaApi('NAO_ENCONTRADO');
  return {
    centavos: preco.totalCentavos,
    descricao: `Plano ${plano.nome} · ${ref.periodo}`,
    validadeMin: 30,
    parcelas: preco.parcelasMax,
  };
}

/** A avulsa só vale para uma aula aberta e com o plano no limite da semana. */
async function validarAvulsa(ctx: ContextoDoAluno, aulaId: string) {
  if (!ctx.academia.regras.avulsaPix) throw new FalhaApi('SEM_PERMISSAO');
  const aula = await agendaMock.aula(ctx, aulaId);
  if (!aula) throw new FalhaApi('NAO_ENCONTRADO');
  if (aula.estado !== 'aberta') throw new FalhaApi('CHECKIN_FORA_DA_JANELA');
  try {
    checarPlano(ctx, lerEstado(ctx), aula.inicio);
  } catch (e) {
    if (e instanceof FalhaApi && e.codigo === 'PLANO_LIMITE_SEMANAL') return;
    throw e;
  }
}

export function criarPagamento(
  ctx: ContextoDoAluno,
  ref: ReferenciaPagamento,
  metodo: MetodoPagamento,
  parcelas: number,
): Pagamento & { criadoEmReal: number } {
  const c = cobranca(ctx, ref);
  const t = agora();
  const id = `pg-${Date.now().toString(36)}`;
  return {
    id,
    contaId: ctx.contaId,
    descricao: c.descricao,
    centavos: c.centavos,
    metodo,
    status: 'pendente',
    parcelas,
    criadoEm: t.toISOString(),
    pagoEm: null,
    pix:
      metodo === 'pix'
        ? {
            copiaECola: `00020126BR.GOV.BCB.PIX.BURPAY.${ctx.academia.endereco.codigo}.${id.toUpperCase()}.${c.centavos}6304`,
            expiraEm: new Date(t.getTime() + c.validadeMin * MINUTO).toISOString(),
          }
        : null,
    referencia: ref,
    criadoEmReal: Date.now(),
  };
}

/** Efeitos de um pagamento confirmado: a avulsa vira check-in; o plano vira assinatura ativa. */
export function aplicarPago(ctx: ContextoDoAluno, p: Pagamento, cartaoFinal: string | null) {
  const t = agora();
  const ref = p.referencia;
  if (ref.tipo === 'avulsa') {
    registrarCheckin(ctx, ref.aulaId, 'aluno', true);
    return;
  }
  if (ref.tipo === 'evento') {
    confirmarInscricao(ctx, ref.inscricaoId);
    return;
  }
  if (ref.tipo === 'troca') {
    // A troca vale na hora; a próxima cobrança já vem no valor novo, na mesma data.
    mudarEstado(ctx, (e) => ({
      ...e,
      assinatura: e.assinatura && { ...e.assinatura, planoId: ref.planoId },
    }));
    return;
  }
  if (ref.tipo === 'mensalidade') {
    quitarMensalidade(ctx);
    return;
  }
  const { planoId, periodo } = ref;
  const meses = MESES_DO_PERIODO[periodo as Periodo] ?? 1;
  mudarEstado(ctx, (e) => ({
    ...e,
    assinatura: {
      id: e.assinatura?.id ?? `as-${p.id}`,
      contaId: ctx.contaId,
      planoId,
      periodo: periodo as Periodo,
      status: 'ativa',
      inicio: diaISO(t),
      proximoVencimento: format(addMonths(emDiaEHora(diaISO(t), '12:00'), meses), 'yyyy-MM-dd'),
      metodo: p.metodo,
      cartaoFinal,
      diasDeAtraso: 0,
      emAbertoCentavos: 0,
    },
  }));
}

/** Mensalidade em aberto paga (Pix do app ou baixa no balcão): libera o check-in. */
export function quitarMensalidade(ctx: ContextoDoAluno): void {
  mudarEstado(ctx, (e) => {
    const a = e.assinatura;
    if (!a) return e;
    const meses = MESES_DO_PERIODO[a.periodo];
    const proximo = a.proximoVencimento
      ? format(addMonths(emDiaEHora(a.proximoVencimento, '12:00'), meses), 'yyyy-MM-dd')
      : null;
    return {
      ...e,
      assinatura: {
        ...a,
        status: 'ativa',
        diasDeAtraso: 0,
        emAbertoCentavos: 0,
        proximoVencimento: proximo,
      },
    };
  });
}

export function guardarPagamento(ctx: ContextoDoAluno, p: Pagamento & { criadoEmReal: number }) {
  mudarEstado(ctx, (e) => ({
    ...e,
    pagamentos: [...e.pagamentos.filter((x) => x.id !== p.id), p],
  }));
}

const semInterno = ({ criadoEmReal: _, ...p }: Pagamento & { criadoEmReal: number }): Pagamento =>
  p;

export const pagamentosMock: PagamentosService = {
  async gerarPix(ctx, referencia) {
    await atrasoSimulado();
    if (referencia.tipo === 'avulsa') await validarAvulsa(ctx, referencia.aulaId);
    const p = criarPagamento(ctx, referencia, 'pix', 1);
    guardarPagamento(ctx, p);
    return semInterno(p);
  },

  async pagarComCartao(ctx, referencia, cartao) {
    await atrasoSimulado();
    if (referencia.tipo === 'avulsa') await validarAvulsa(ctx, referencia.aulaId);
    if (consumirFalha('pagamentoRecusado')) throw new FalhaApi('PAGAMENTO_RECUSADO');
    const p = {
      ...criarPagamento(ctx, referencia, 'cartao', cartao.parcelas),
      status: 'pago' as const,
      pagoEm: agora().toISOString(),
    };
    guardarPagamento(ctx, p);
    aplicarPago(ctx, p, cartao.numero.slice(-4));
    return semInterno(p);
  },

  async acompanhar(ctx, pagamentoId) {
    const p = lerEstado(ctx).pagamentos.find((x) => x.id === pagamentoId);
    if (!p) throw new FalhaApi('NAO_ENCONTRADO');
    if (p.status !== 'pendente') return semInterno(p);
    if (p.pix && agora().getTime() >= Date.parse(p.pix.expiraEm)) {
      const expirado = { ...p, status: 'expirado' as const };
      guardarPagamento(ctx, expirado);
      return semInterno(expirado);
    }
    if (Date.now() - p.criadoEmReal < PIX_CONFIRMA_EM_MS) return semInterno(p);
    const pago = { ...p, status: 'pago' as const, pagoEm: agora().toISOString() };
    guardarPagamento(ctx, pago);
    aplicarPago(ctx, pago, null);
    return semInterno(pago);
  },
};
