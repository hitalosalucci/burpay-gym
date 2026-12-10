import type { CookieSessao, Perfil, Sessao } from '@burpay/contracts';

/** Sessão (ADR 0014). `academia` é o slug; null = conta da plataforma (super-admin). */
export interface SessaoService {
  /** Pede o código para o celular. Devolve o celular mascarado para a tela. */
  entrar(academia: string | null, celular: string): Promise<{ mascara: string }>;
  confirmarCodigo(academia: string | null, celular: string, codigo: string): Promise<Sessao>;
  atual(academia: string | null): Promise<Sessao | null>;
  trocarPerfil(academia: string | null, perfil: Perfil): Promise<Sessao>;
  sair(academia: string | null): Promise<void>;
  /** No servidor: monta a sessão a partir do cookie já verificado. */
  montar(cookie: CookieSessao): Promise<Sessao | null>;
}
