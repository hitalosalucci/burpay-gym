import type { Academia, Usuario } from '@burpay/contracts';
import * as usina from './academias/usina-box';
import * as mare from './academias/academia-mare';
import * as forja from './academias/forja-barbell';

export { superadmins } from './plataforma';
export * from './relogio';

/** As três academias de exemplo (ARQUITETURA §7). */
export const academias: Academia[] = [usina.academia, mare.academia, forja.academia];

/** Pessoas de exemplo de todas as academias. */
export const pessoas: Usuario[] = [...usina.pessoas, ...mare.pessoas, ...forja.pessoas];

/** Código de login simulado. */
export const CODIGO_LOGIN_MOCK = '123456';
