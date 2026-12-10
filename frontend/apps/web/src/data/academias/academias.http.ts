import type { AcademiasService } from './academias.service';

const naoImplementado = () => {
  throw new Error('AcademiasService HTTP chega na fase 2 (backend).');
};

/** Implementação real (fase 2), com data/http/cliente.ts. */
export const academiasHttp: AcademiasService = {
  listarEnderecos: naoImplementado,
  porSlug: naoImplementado,
  porId: naoImplementado,
  buscar: naoImplementado,
};
