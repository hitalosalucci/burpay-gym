import { z } from 'zod';

export const CodigoErro = z.enum([
  'CHECKIN_FORA_DA_JANELA',
  'PLANO_LIMITE_SEMANAL',
  'LIMITE_DIARIO',
  'CONTRASTE_INSUFICIENTE',
  'DADOS_INVALIDOS',
  'SEM_PLANO',
  'PLANO_BLOQUEADO',
  'AULA_LOTADA',
  'JA_NA_FILA',
  'PAGAMENTO_RECUSADO',
  'SESSAO_EXPIRADA',
  'SEM_PERMISSAO',
  'CODIGO_INVALIDO',
  'CELULAR_JA_CADASTRADO',
  'CONVITE_INVALIDO',
  'NAO_ENCONTRADO',
  'SEM_CHECKIN_NA_AULA',
  'AULA_NAO_COMECOU',
  'INSCRICAO_ENCERRADA',
  'VAGAS_ESGOTADAS',
  'JA_INSCRITO',
  'TROCA_INVALIDA',
  'CHAMADA_ENCERRADA',
  'HORARIO_OCUPADO',
  'JA_NA_AULA',
  'VALOR_INSUFICIENTE',
  'NOME_EM_USO',
  'SEM_INTERNET',
  'ERRO_INTERNO',
]);
export type CodigoErro = z.infer<typeof CodigoErro>;

/** Formato de erro da API. A `mensagem` é para log; o texto da tela sai do `codigo`. */
export const ErroApi = z.object({
  codigo: CodigoErro,
  mensagem: z.string(),
  detalhes: z.record(z.string(), z.unknown()).optional(),
});
export type ErroApi = z.infer<typeof ErroApi>;

/** Erro lançado pelos serviços (mock e HTTP) com o código estável. */
export class FalhaApi extends Error {
  readonly codigo: CodigoErro;
  readonly detalhes: Record<string, unknown> | undefined;

  constructor(codigo: CodigoErro, mensagem?: string, detalhes?: Record<string, unknown>) {
    super(mensagem ?? codigo);
    this.name = 'FalhaApi';
    this.codigo = codigo;
    this.detalhes = detalhes;
  }

  paraJson(): ErroApi {
    return {
      codigo: this.codigo,
      mensagem: this.message,
      ...(this.detalhes ? { detalhes: this.detalhes } : {}),
    };
  }
}

export function ehFalhaApi(e: unknown): e is FalhaApi {
  return e instanceof FalhaApi || (typeof e === 'object' && e !== null && 'codigo' in e);
}
