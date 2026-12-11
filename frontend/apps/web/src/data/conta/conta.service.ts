import type { PreferenciasDeAviso } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Dados da pessoa como a conta mostra (edição fica com a recepção na v1). */
export interface DadosDaConta {
  nome: string;
  email: string;
  celular: string;
  /** Primeiro dia na academia. */
  desde: string;
}

export interface ContaService {
  dados(ctx: ContextoDoAluno): Promise<DadosDaConta>;
  preferencias(ctx: ContextoDoAluno): Promise<PreferenciasDeAviso>;
  salvarPreferencias(
    ctx: ContextoDoAluno,
    preferencias: PreferenciasDeAviso,
  ): Promise<PreferenciasDeAviso>;
}
