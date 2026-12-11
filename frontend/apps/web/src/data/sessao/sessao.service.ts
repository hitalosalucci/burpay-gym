import type { ContaNova, CookieSessao, Perfil, Sessao } from '@burpay/contracts';

/** Sessão (ADR 0014). `academia` é o slug; null = conta da plataforma (super-admin). */
export interface SessaoService {
  /** Pede o código para o celular ou e-mail. Devolve o destino mascarado para a tela. */
  entrar(academia: string | null, celular: string): Promise<{ mascara: string }>;
  confirmarCodigo(academia: string | null, celular: string, codigo: string): Promise<Sessao>;
  /** Cadastro: cria a conta na academia ao confirmar o celular e já entra. */
  criarConta(academia: string, conta: ContaNova, codigo: string): Promise<Sessao>;
  atual(academia: string | null): Promise<Sessao | null>;
  trocarPerfil(academia: string | null, perfil: Perfil): Promise<Sessao>;
  sair(academia: string | null): Promise<void>;
  /** Boas-vindas do aluno: como quer ser chamado no app. */
  concluirBoasVindas(academia: string, apelido: string): Promise<Sessao>;
  /** Volta a mostrar as boas-vindas (barra de desenvolvimento). */
  reverBoasVindas(academia: string): Promise<Sessao>;
  /** No servidor: monta a sessão a partir do cookie já verificado. */
  montar(cookie: CookieSessao): Promise<Sessao | null>;
}
