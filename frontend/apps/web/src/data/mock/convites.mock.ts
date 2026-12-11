import type { Academia, Convite } from '@burpay/contracts';
import { fixturesPorAcademia } from '@burpay/mocks';
import { gravarStore, lerStore } from './infra.mock';

const CHAVE = 'equipe:convites';

/** Convites feitos no balcão, gravados por academia. */
export function convitesDoBalcao(academia: Academia): Convite[] {
  return lerStore<Convite[]>(academia.endereco.slug, CHAVE, () => []);
}

export function gravarConvite(academia: Academia, convite: Convite): void {
  gravarStore(academia.endereco.slug, CHAVE, [...convitesDoBalcao(academia), convite]);
}

/** Convites de exemplo mais os feitos no balcão. */
export function convitesDa(academia: Academia): Convite[] {
  return [...(fixturesPorAcademia[academia.id]?.convites ?? []), ...convitesDoBalcao(academia)];
}

export function conviteDe(academia: Academia, codigo: string): Convite | undefined {
  return convitesDa(academia).find((c) => c.codigo.toUpperCase() === codigo.toUpperCase());
}
