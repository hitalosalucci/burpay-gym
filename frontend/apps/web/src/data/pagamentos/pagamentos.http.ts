import type { PagamentosService } from './pagamentos.service';

const naoImplementado = () => {
  throw new Error('PagamentosService HTTP chega na fase 2 (backend, Checkout Bricks).');
};

export const pagamentosHttp: PagamentosService = {
  gerarPix: naoImplementado,
  pagarComCartao: naoImplementado,
  acompanhar: naoImplementado,
};
