import type { CadastroService } from './cadastro.service';

const naoImplementado = () => {
  throw new Error('CadastroService HTTP chega na fase 2 (backend).');
};

export const cadastroHttp: CadastroService = {
  formulario: naoImplementado,
  convite: naoImplementado,
  rascunho: naoImplementado,
  salvar: naoImplementado,
  descartar: naoImplementado,
  aplicarConvite: naoImplementado,
  salvarMeta: naoImplementado,
};
