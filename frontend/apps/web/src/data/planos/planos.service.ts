import type { Academia, MeuPlano, Plano } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

export interface PlanosService {
  /** Vitrine: planos à venda no app. */
  listar(academia: Academia): Promise<Plano[]>;
  /** Plano e assinatura do aluno logado, com o uso da semana. */
  meu(ctx: ContextoDoAluno): Promise<MeuPlano>;
  /** Escolher "combinar na recepção": a assinatura fica pendente, sem cobrança no app. */
  combinarNaRecepcao(ctx: ContextoDoAluno): Promise<MeuPlano>;
}
