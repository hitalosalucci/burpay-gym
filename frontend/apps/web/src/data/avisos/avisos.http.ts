import type { AvisosService } from './avisos.service';

const naoImplementado = () => {
  throw new Error('AvisosService HTTP chega na fase 2 (backend).');
};

export const avisosHttp: AvisosService = { resumo: naoImplementado };
