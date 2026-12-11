import { atrasoSimulado } from '../mock/infra.mock';
import { fixturesDa } from '../mock/aluno.mock';
import type { AvisosService } from './avisos.service';

export const avisosMock: AvisosService = {
  async resumo(ctx) {
    await atrasoSimulado();
    return fixturesDa(ctx.academia).avisos;
  },
};
