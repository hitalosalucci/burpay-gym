import { FalhaApi, RascunhoCadastro } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { agora } from '../relogio';
import { atrasoSimulado, gravarStore, lerStore } from '../mock/infra.mock';
import { mudarEstado } from '../mock/aluno.mock';
import { agendaMock, registrarCheckin } from '../agenda/agenda.mock';
import { conviteDe } from '../mock/convites.mock';
import { RASCUNHO_VAZIO, type CadastroService } from './cadastro.service';
import { formularioDa, planosDa } from '../mock/gestao.mock';

const CHAVE = 'cadastro';

function lerRascunho(slug: string): RascunhoCadastro {
  const salvo = lerStore<unknown>(slug, CHAVE, () => RASCUNHO_VAZIO);
  const r = RascunhoCadastro.safeParse(salvo);
  return r.success ? r.data : RASCUNHO_VAZIO;
}

export const cadastroMock: CadastroService = {
  async formulario(academia) {
    await atrasoSimulado();
    return formularioDa(academia);
  },

  async convite(academia, codigo) {
    await atrasoSimulado();
    const convite = conviteDe(academia, codigo);
    if (!convite) return null;
    const plano = planosDa(academia).find((p) => p.id === convite.plano?.planoId) ?? null;
    // A aula aparece do ponto de vista de quem ainda não tem conta.
    const primeiraAula = convite.primeiraAulaId
      ? await agendaMock.aula(
          { academia, contaId: `convite-${convite.codigo}` },
          convite.primeiraAulaId,
        )
      : null;
    return { convite, expirado: diaISO(agora()) > convite.validoAte, plano, primeiraAula };
  },

  async rascunho(academia) {
    return lerRascunho(academia.endereco.slug);
  },

  async salvar(academia, rascunho) {
    const r = RascunhoCadastro.parse(rascunho);
    gravarStore(academia.endereco.slug, CHAVE, r);
    return r;
  },

  async descartar(academia) {
    gravarStore(academia.endereco.slug, CHAVE, RASCUNHO_VAZIO);
  },

  async aplicarConvite(ctx, codigo) {
    await atrasoSimulado();
    const convite = conviteDe(ctx.academia, codigo);
    if (!convite) throw new FalhaApi('CONVITE_INVALIDO');
    if (convite.plano) {
      const { planoId, periodo } = convite.plano;
      mudarEstado(ctx, (e) => ({
        ...e,
        assinatura: e.assinatura ?? {
          id: `as-${convite.codigo.toLowerCase()}`,
          contaId: ctx.contaId,
          planoId,
          periodo,
          status: 'pendente',
          inicio: diaISO(agora()),
          proximoVencimento: null,
          metodo: null,
          cartaoFinal: null,
          diasDeAtraso: 0,
          emAbertoCentavos: 0,
        },
      }));
    }
    if (convite.primeiraAulaId) registrarCheckin(ctx, convite.primeiraAulaId, 'convite', false);
  },

  async salvarMeta(ctx, meta) {
    await atrasoSimulado();
    mudarEstado(ctx, (e) => ({ ...e, meta }));
  },
};
