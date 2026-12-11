import { ehFalhaApi, type CodigoErro } from '@burpay/contracts';

/** O que aconteceu e o que fazer, por código de erro (guia de voz: frase curta, com "você"). */
const TEXTOS: Partial<Record<CodigoErro, string>> = {
  SEM_INTERNET: 'Sem internet. Confira a conexão e tente de novo.',
  CODIGO_INVALIDO: 'Código errado. Confira os 6 números e tente de novo.',
  CELULAR_JA_CADASTRADO: 'Esse celular já tem conta aqui. Entre com ele.',
  CONVITE_INVALIDO: 'Convite não encontrado. Peça um novo para o box.',
  AULA_LOTADA: 'A aula lotou agora. Entre na fila para pegar a próxima vaga.',
  CHECKIN_FORA_DA_JANELA: 'O check-in dessa aula não está aberto agora.',
  PLANO_LIMITE_SEMANAL: 'Suas aulas da semana já foram. Faça uma aula avulsa ou suba de plano.',
  LIMITE_DIARIO: 'Você já tem aula nesse dia. Cancele a outra para reservar esta.',
  CONTRASTE_INSUFICIENTE:
    'Com essa cor, o texto fica difícil de ler. Escolha uma cor mais clara ou mais escura.',
  DADOS_INVALIDOS: 'Confira os campos marcados e tente de novo.',
  PLANO_BLOQUEADO: 'Check-in bloqueado. Regularize a mensalidade para liberar.',
  SEM_PLANO: 'Você ainda não tem plano. Escolha um para fazer check-in.',
  JA_NA_FILA: 'Você já está na fila dessa aula.',
  PAGAMENTO_RECUSADO: 'Pagamento recusado. Confira os dados ou use outro cartão.',
  SESSAO_EXPIRADA: 'Sua sessão acabou. Entre de novo.',
  SEM_PERMISSAO: 'Você não tem acesso a isso. Fale com o box.',
  NAO_ENCONTRADO: 'Não achamos o que você procurou. Volte e tente de novo.',
  SEM_CHECKIN_NA_AULA: 'Faça check-in na aula para registrar o resultado.',
  AULA_NAO_COMECOU: 'Registre o resultado depois que a aula começar.',
  INSCRICAO_ENCERRADA: 'As inscrições deste evento já fecharam.',
  VAGAS_ESGOTADAS: 'As vagas acabaram. Escolha outra categoria.',
  JA_INSCRITO: 'Você já está inscrito neste evento.',
  TROCA_INVALIDA: 'Essa troca não está disponível agora. Fale com a recepção.',
  CHAMADA_ENCERRADA: 'O prazo da chamada acabou. As reservas ficaram como não confirmadas.',
  HORARIO_OCUPADO: 'Esse horário não está livre. Escolha outro.',
  JA_NA_AULA: 'Essa pessoa já está na aula.',
  VALOR_INSUFICIENTE: 'O valor não cobre a mensalidade em aberto. Confira e tente de novo.',
  NOME_EM_USO: 'Já existe uma com esse nome. Escolha outro.',
};

export function textoDoErro(e: unknown, padrao = 'Algo deu errado. Tente de novo.'): string {
  if (ehFalhaApi(e)) return TEXTOS[e.codigo] ?? padrao;
  return padrao;
}

export function codigoDoErro(e: unknown): CodigoErro | null {
  return ehFalhaApi(e) ? e.codigo : null;
}
