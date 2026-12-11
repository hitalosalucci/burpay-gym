import type { DadosCartao, Pagamento, ReferenciaPagamento } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/**
 * Pagamentos (ADR 0018). O valor sai do servidor pela referência (plano e período, ou a aula
 * avulsa): a tela nunca manda preço. Na fase 2, Checkout Bricks do Mercado Pago.
 */
export interface PagamentosService {
  gerarPix(ctx: ContextoDoAluno, referencia: ReferenciaPagamento): Promise<Pagamento>;
  pagarComCartao(
    ctx: ContextoDoAluno,
    referencia: ReferenciaPagamento,
    cartao: DadosCartao,
  ): Promise<Pagamento>;
  /** Situação atual; a tela consulta enquanto o Pix está pendente. */
  acompanhar(ctx: ContextoDoAluno, pagamentoId: string): Promise<Pagamento>;
}
