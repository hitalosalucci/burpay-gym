import { FalhaApi, type Aviso } from '@burpay/contracts';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { fixturesDa, type ContextoDoAluno } from '../mock/aluno.mock';
import { lerConteudo, mudarConteudo } from '../mock/conteudo.mock';
import type { AvisosService } from './avisos.service';
import { listaDeAvisosDa } from '../mock/gestao.mock';

/** Avisos publicados até agora, com o lido e a confirmação do aluno. */
function avisosDo(ctx: ContextoDoAluno): Aviso[] {
  const c = lerConteudo(ctx);
  const t = agora().getTime();
  return listaDeAvisosDa(ctx.academia)
    .filter((a) => Date.parse(a.publicadoEm) <= t)
    .map((a) => ({
      ...a,
      lido: c.lidos.includes(a.id) || !!c.confirmados[a.id],
      confirmadoEm: c.confirmados[a.id] ?? null,
    }))
    .sort(
      (a, b) =>
        Number(b.prioridade !== 'normal') - Number(a.prioridade !== 'normal') ||
        Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm),
    );
}

export const avisosMock: AvisosService = {
  async resumo(ctx) {
    await atrasoSimulado();
    const base = fixturesDa(ctx.academia).avisos;
    return { ...base, naoLidos: avisosDo(ctx).filter((a) => !a.lido).length };
  },

  async listar(ctx) {
    await atrasoSimulado();
    return avisosDo(ctx);
  },

  async aviso(ctx, id) {
    await atrasoSimulado();
    return avisosDo(ctx).find((a) => a.id === id) ?? null;
  },

  async marcarLido(ctx, id) {
    await atrasoSimulado();
    mudarConteudo(ctx, (c) => (c.lidos.includes(id) ? c : { ...c, lidos: [...c.lidos, id] }));
  },

  async marcarTodosLidos(ctx) {
    await atrasoSimulado();
    // "Marcar lidos" não confirma leitura: aviso que pede "Li e entendi" continua pedindo.
    const ids = avisosDo(ctx).map((a) => a.id);
    mudarConteudo(ctx, (c) => ({ ...c, lidos: [...new Set([...c.lidos, ...ids])] }));
  },

  async confirmarLeitura(ctx, id) {
    await atrasoSimulado();
    const aviso = avisosDo(ctx).find((a) => a.id === id);
    if (!aviso) throw new FalhaApi('NAO_ENCONTRADO');
    const em = agora().toISOString();
    mudarConteudo(ctx, (c) => ({
      ...c,
      lidos: [...new Set([...c.lidos, id])],
      confirmados: { ...c.confirmados, [id]: c.confirmados[id] ?? em },
    }));
    return { ...aviso, lido: true, confirmadoEm: aviso.confirmadoEm ?? em };
  },
};
