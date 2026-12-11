import type { MeuPlano } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import {
  fixturesDa,
  lerEstado,
  mudarEstado,
  usadasNaSemanaDe,
  type ContextoDoAluno,
} from '../mock/aluno.mock';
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
};
