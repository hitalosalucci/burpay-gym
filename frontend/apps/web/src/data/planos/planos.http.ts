import type { PlanosService } from './planos.service';

const naoImplementado = () => {
  throw new Error('PlanosService HTTP chega na fase 2 (backend).');
};

export const planosHttp: PlanosService = {
  listar: naoImplementado,
  meu: naoImplementado,
  combinarNaRecepcao: naoImplementado,
};
