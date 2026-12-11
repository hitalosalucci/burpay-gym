import type { SessaoService } from './sessao.service';

const naoImplementado = () => {
  throw new Error('SessaoService HTTP chega na fase 2 (backend).');
};

export const sessaoHttp: SessaoService = {
  entrar: naoImplementado,
  confirmarCodigo: naoImplementado,
  criarConta: naoImplementado,
  atual: naoImplementado,
  trocarPerfil: naoImplementado,
  sair: naoImplementado,
  concluirBoasVindas: naoImplementado,
  reverBoasVindas: naoImplementado,
  montar: naoImplementado,
};
