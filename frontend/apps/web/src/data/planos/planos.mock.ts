import { DadosCartao, FalhaApi, type MeuPlano, type Pagamento } from '@burpay/contracts';
import { cicloDaAssinatura, diaISO, emDiaEHora } from '@burpay/contracts/regras';
import { addDays, addMonths, format } from 'date-fns';
import { agora } from '../relogio';
import { atrasoSimulado, consumirFalha } from '../mock/infra.mock';
import {
  fixturesDa,
  lerEstado,
  mudarEstado,
  usadasNaSemanaDe,
  type ContextoDoAluno,
} from '../mock/aluno.mock';
import { mudarConteudo } from '../mock/conteudo.mock';
import { aplicarPago, criarPagamento, guardarPagamento } from '../pagamentos/pagamentos.mock';
import type { PlanosService } from './planos.service';

function meuPlano(ctx: ContextoDoAluno): MeuPlano {
  const estado = lerEstado(ctx);
  const plano =
    fixturesDa(ctx.academia).planos.find((p) => p.id === estado.assinatura?.planoId) ?? null;
  return {
    assinatura: estado.assinatura,
    plano,
    usadasNaSemana: usadasNaSemanaDe(estado, agora()),
  };
}

const NOMES_DOS_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const dia = (iso: string) => emDiaEHora(iso, '12:00');

/** Três mensalidades pagas antes do ciclo atual (dados de exemplo do histórico). */
function anteriores(ctx: ContextoDoAluno): Pagamento[] {
  const { assinatura, plano } = meuPlano(ctx);
  if (!assinatura?.proximoVencimento || !plano || assinatura.metodo === 'manual') return [];
  const preco = plano.precos.find((p) => p.periodo === assinatura.periodo);
  if (!preco) return [];
  // Em atraso, o vencimento em aberto é o "próximo": os pagos vêm antes dele nos dois casos.
  const base = dia(assinatura.proximoVencimento);
  return [1, 2, 3]
    .map((i) => addMonths(base, -i))
    .filter((d) => diaISO(d) >= assinatura.inicio)
    .map((d, i) => {
      const pago = addDays(d, assinatura.metodo === 'pix' ? i % 2 : 0);
      return {
        id: `pg-hist-${diaISO(d)}`,
        contaId: ctx.contaId,
        descricao: `${NOMES_DOS_MESES[d.getMonth()]}`,
        centavos: preco.totalCentavos,
        metodo: assinatura.metodo === 'cartao' ? 'cartao' : 'pix',
        status: 'pago',
        parcelas: 1,
        criadoEm: d.toISOString(),
        pagoEm: pago.toISOString(),
        pix: null,
        referencia: { tipo: 'mensalidade', assinaturaId: assinatura.id },
      } satisfies Pagamento;
    });
}

export const planosMock: PlanosService = {
  async listar(academia) {
    await atrasoSimulado();
    return fixturesDa(academia).planos.filter((p) => p.vendaNoApp);
  },

  async meu(ctx) {
    await atrasoSimulado();
    return meuPlano(ctx);
  },

  async combinarNaRecepcao(ctx) {
    await atrasoSimulado();
    mudarEstado(ctx, (e) => ({
      ...e,
      assinatura: e.assinatura ?? {
        id: `as-${ctx.contaId.slice(0, 12)}`,
        contaId: ctx.contaId,
        planoId: fixturesDa(ctx.academia).planos[0]!.id,
        periodo: 'mensal',
        status: 'pendente',
        inicio: diaISO(agora()),
        proximoVencimento: null,
        metodo: 'manual',
        cartaoFinal: null,
        diasDeAtraso: 0,
        emAbertoCentavos: 0,
      },
    }));
    return meuPlano(ctx);
  },

  async historico(ctx) {
    await atrasoSimulado();
    const doApp = lerEstado(ctx)
      .pagamentos.filter((p) => p.status === 'pago')
      .map(({ criadoEmReal: _, ...p }) => p as Pagamento);
    return [...doApp, ...anteriores(ctx)].sort(
      (a, b) => Date.parse(b.pagoEm ?? b.criadoEm) - Date.parse(a.pagoEm ?? a.criadoEm),
    );
  },

  async subirNoCartao(ctx, planoId) {
    await atrasoSimulado();
    const { assinatura } = meuPlano(ctx);
    if (!assinatura || assinatura.metodo !== 'cartao' || !assinatura.cartaoFinal) {
      throw new FalhaApi('TROCA_INVALIDA');
    }
    if (consumirFalha('pagamentoRecusado')) throw new FalhaApi('PAGAMENTO_RECUSADO');
    const p = {
      ...criarPagamento(ctx, { tipo: 'troca', planoId }, 'cartao', 1),
      status: 'pago' as const,
      pagoEm: agora().toISOString(),
    };
    guardarPagamento(ctx, p);
    aplicarPago(ctx, p, assinatura.cartaoFinal);
    const { criadoEmReal: _, ...saida } = p;
    return saida;
  },

  async cancelar(ctx, motivo) {
    await atrasoSimulado();
    const { assinatura } = meuPlano(ctx);
    if (!assinatura || assinatura.status !== 'ativa') throw new FalhaApi('TROCA_INVALIDA');
    const ciclo = cicloDaAssinatura(assinatura);
    mudarEstado(ctx, (e) => ({
      ...e,
      assinatura: e.assinatura && {
        ...e.assinatura,
        status: 'cancelada',
        proximoVencimento: null,
        acessoAte: ciclo?.fim ?? diaISO(agora()),
      },
    }));
    mudarConteudo(ctx, (c) => ({
      ...c,
      cancelamentos: [...c.cancelamentos, { motivo, em: agora().toISOString() }],
    }));
    return meuPlano(ctx);
  },

  async reativar(ctx) {
    await atrasoSimulado();
    const { assinatura } = meuPlano(ctx);
    if (
      !assinatura ||
      assinatura.status !== 'cancelada' ||
      !assinatura.acessoAte ||
      assinatura.acessoAte < diaISO(agora())
    ) {
      throw new FalhaApi('TROCA_INVALIDA');
    }
    mudarEstado(ctx, (e) => ({
      ...e,
      assinatura: e.assinatura && {
        ...e.assinatura,
        status: 'ativa',
        proximoVencimento: format(addDays(dia(assinatura.acessoAte!), 1), 'yyyy-MM-dd'),
        acessoAte: null,
      },
    }));
    return meuPlano(ctx);
  },

  async usarCartao(ctx, entrada) {
    await atrasoSimulado();
    const cartao = DadosCartao.parse(entrada);
    if (consumirFalha('pagamentoRecusado')) throw new FalhaApi('PAGAMENTO_RECUSADO');
    mudarEstado(ctx, (e) => ({
      ...e,
      assinatura: e.assinatura && {
        ...e.assinatura,
        metodo: 'cartao',
        cartaoFinal: cartao.numero.slice(-4),
      },
    }));
    return meuPlano(ctx);
  },
};
