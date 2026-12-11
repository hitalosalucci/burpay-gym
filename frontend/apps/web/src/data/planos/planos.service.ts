import type {
  Academia,
  DadosCartao,
  MeuPlano,
  MotivoDeCancelamento,
  Pagamento,
  Plano,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

export interface PlanosService {
  /** Vitrine: planos à venda no app. */
  listar(academia: Academia): Promise<Plano[]>;
  /** Plano e assinatura do aluno logado, com o uso da semana. */
  meu(ctx: ContextoDoAluno): Promise<MeuPlano>;
  /** Escolher "combinar na recepção": a assinatura fica pendente, sem cobrança no app. */
  combinarNaRecepcao(ctx: ContextoDoAluno): Promise<MeuPlano>;
  /** Cobranças do aluno, da mais nova para a mais antiga. */
  historico(ctx: ContextoDoAluno): Promise<Pagamento[]>;
  /** Subir de plano cobrando a diferença no cartão da recorrência. Pix vai por `pagamentos`. */
  subirNoCartao(ctx: ContextoDoAluno, planoId: string): Promise<Pagamento>;
  /** Para a recorrência: sem cobrança nova, sem reembolso, acesso até o fim do período pago. */
  cancelar(ctx: ContextoDoAluno, motivo: MotivoDeCancelamento): Promise<MeuPlano>;
  reativar(ctx: ContextoDoAluno): Promise<MeuPlano>;
  /** Passa a cobrar no cartão recorrente (ou troca o cartão). */
  usarCartao(ctx: ContextoDoAluno, cartao: DadosCartao): Promise<MeuPlano>;
}
