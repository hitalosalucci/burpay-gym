import type { TreinosService } from './treinos.service';

const naoImplementado = () => {
  throw new Error('TreinosService HTTP chega na fase 2 (backend).');
};

export const treinosHttp: TreinosService = { doDia: naoImplementado, ficha: naoImplementado };
