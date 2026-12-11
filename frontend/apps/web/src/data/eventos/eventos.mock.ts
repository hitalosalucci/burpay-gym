import { FalhaApi, PedidoDeInscricao, type Evento, type Inscricao } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { dadosIniciais, type ContextoDoAluno } from '../mock/aluno.mock';
import { lerConteudo, mudarConteudo, novoId } from '../mock/conteudo.mock';
import type { EventosService } from './eventos.service';
import { eventosDa } from '../mock/gestao.mock';

/** Eventos com a sua inscrição; inscrições novas (do mock) somam na contagem e nas vagas. */
export function eventosDo(ctx: ContextoDoAluno): Evento[] {
  const c = lerConteudo(ctx);
  const daFixture = new Set(
    (dadosIniciais(ctx.academia, ctx.contaId)?.inscricoes ?? []).map((i) => i.id),
  );
  return eventosDa(ctx.academia).map((e) => {
    const minha = c.inscricoes.find((i) => i.eventoId === e.id) ?? null;
    const nova = minha && minha.status === 'confirmada' && !daFixture.has(minha.id);
    return {
      ...e,
      inscritos: e.inscritos + (nova ? 1 : 0),
      categorias: e.categorias.map((cat) => ({
        ...cat,
        vagas:
          cat.vagas !== null && nova && minha.categoriaId === cat.id
            ? Math.max(0, cat.vagas - 1)
            : cat.vagas,
      })),
      minhaInscricao: minha,
    };
  });
}

export const eventosMock: EventosService = {
  async listar(ctx) {
    await atrasoSimulado();
    const t = agora().getTime();
    return eventosDo(ctx)
      .filter((e) => Date.parse(e.fim) >= t || e.minhaInscricao)
      .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio));
  },

  async evento(ctx, id) {
    await atrasoSimulado();
    return eventosDo(ctx).find((e) => e.id === id) ?? null;
  },

  async inscrever(ctx, entrada) {
    await atrasoSimulado();
    const pedido = PedidoDeInscricao.parse(entrada);
    const evento = eventosDo(ctx).find((e) => e.id === pedido.eventoId);
    if (!evento) throw new FalhaApi('NAO_ENCONTRADO');
    if (evento.minhaInscricao?.status === 'confirmada') throw new FalhaApi('JA_INSCRITO');
    if (diaISO(agora()) > evento.inscricaoAte) throw new FalhaApi('INSCRICAO_ENCERRADA');
    if (evento.capacidade !== null && evento.inscritos >= evento.capacidade) {
      throw new FalhaApi('VAGAS_ESGOTADAS');
    }
    const categoria = evento.categorias.find((c) => c.id === pedido.categoriaId);
    if (evento.categorias.length && (!categoria || categoria.vagas === 0)) {
      throw new FalhaApi('VAGAS_ESGOTADAS');
    }
    const inscricao: Inscricao = {
      id: evento.minhaInscricao?.id ?? novoId('in'),
      eventoId: evento.id,
      numero: evento.minhaInscricao?.numero ?? evento.inscritos + 1,
      categoriaId: pedido.categoriaId,
      camiseta: evento.pedeCamiseta ? pedido.camiseta : null,
      status: evento.precoCentavos === 0 ? 'confirmada' : 'pendente',
      criadaEm: agora().toISOString(),
    };
    mudarConteudo(ctx, (c) => ({
      ...c,
      inscricoes: [...c.inscricoes.filter((i) => i.eventoId !== evento.id), inscricao],
    }));
    return inscricao;
  },
};

/** Pix pago: a inscrição pendente vira confirmada. */
export function confirmarInscricao(ctx: ContextoDoAluno, inscricaoId: string): void {
  mudarConteudo(ctx, (c) => ({
    ...c,
    inscricoes: c.inscricoes.map((i) =>
      i.id === inscricaoId ? { ...i, status: 'confirmada' as const } : i,
    ),
  }));
}
