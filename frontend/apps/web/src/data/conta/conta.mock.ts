import { FalhaApi, PreferenciasDeAviso } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { pessoas } from '@burpay/mocks';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { dadosIniciais } from '../mock/aluno.mock';
import { lerContaNova } from '../mock/conta-nova.mock';
import { lerConteudo, mudarConteudo } from '../mock/conteudo.mock';
import type { ContaService } from './conta.service';

export const contaMock: ContaService = {
  async dados(ctx) {
    await atrasoSimulado();
    const p = pessoas.find((x) => x.id === ctx.contaId);
    const nova = lerContaNova(ctx.contaId);
    const d = dadosIniciais(ctx.academia, ctx.contaId);
    const fonte = p ?? nova;
    if (!fonte) throw new FalhaApi('NAO_ENCONTRADO');
    return {
      nome: fonte.nome,
      email: fonte.email,
      celular: fonte.celular,
      desde: d?.desde ?? d?.assinatura?.inicio ?? diaISO(agora()),
    };
  },

  async preferencias(ctx) {
    await atrasoSimulado();
    return lerConteudo(ctx).preferencias;
  },

  async salvarPreferencias(ctx, entrada) {
    await atrasoSimulado();
    const preferencias = PreferenciasDeAviso.parse(entrada);
    mudarConteudo(ctx, (c) => ({ ...c, preferencias }));
    return preferencias;
  },
};
