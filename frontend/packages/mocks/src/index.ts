import type { Academia, Usuario } from '@burpay/contracts';
import * as usina from './academias/usina-box';
import * as mare from './academias/academia-mare';
import * as forja from './academias/forja-barbell';

import type { FixturesDaAcademia } from './agenda/tipos';
import { fixtures as fxUsina } from './academias/usina-box/agenda';
import { fixtures as fxMare } from './academias/academia-mare/agenda';
import { fixtures as fxForja } from './academias/forja-barbell/agenda';

export {
  superadmins,
  academiasDaPlataforma,
  faturasDaPlataforma,
  saudeDaPlataforma,
} from './plataforma';
export * from './agenda/tipos';
export * from './agenda/gerar';
export * from './relogio';

/** As três academias de exemplo (ARQUITETURA §7). */
export const academias: Academia[] = [usina.academia, mare.academia, forja.academia];

/** Pessoas de exemplo de todas as academias. */
export const pessoas: Usuario[] = [...usina.pessoas, ...mare.pessoas, ...forja.pessoas];

/** Código de login simulado. */
export const CODIGO_LOGIN_MOCK = '123456';

/** Grade, planos, alunos e cadastro de cada academia de exemplo. */
export const fixturesPorAcademia: Record<string, FixturesDaAcademia> = {
  [fxUsina.academiaId]: fxUsina,
  [fxMare.academiaId]: fxMare,
  [fxForja.academiaId]: fxForja,
};
export { wod as montarWod, resumos } from './conteudo/wod';
