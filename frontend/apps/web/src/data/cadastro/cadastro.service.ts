import type {
  Academia,
  AulaParaAluno,
  Convite,
  FormularioCadastro,
  Plano,
  RascunhoCadastro,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

export interface ConviteAberto {
  convite: Convite;
  expirado: boolean;
  plano: Plano | null;
  primeiraAula: AulaParaAluno | null;
}

/** Cadastro do aluno (PRD · Onboarding): formulário da academia, convite e rascunho. */
export interface CadastroService {
  formulario(academia: Academia): Promise<FormularioCadastro>;
  convite(academia: Academia, codigo: string): Promise<ConviteAberto | null>;
  /** Rascunho deste aparelho: sair no meio salva, voltar retoma do mesmo passo. */
  rascunho(academia: Academia): Promise<RascunhoCadastro>;
  salvar(academia: Academia, rascunho: RascunhoCadastro): Promise<RascunhoCadastro>;
  descartar(academia: Academia): Promise<void>;
  /** Depois de criar a conta: aplica o convite (plano e primeira aula reservada). */
  aplicarConvite(ctx: ContextoDoAluno, codigo: string): Promise<void>;
  salvarMeta(ctx: ContextoDoAluno, meta: number): Promise<void>;
}

export const RASCUNHO_VAZIO: RascunhoCadastro = {
  passo: 'conta',
  conviteCodigo: null,
  conta: null,
  celularConfirmado: false,
  dados: null,
  meta: null,
  saude: null,
  plano: null,
};
