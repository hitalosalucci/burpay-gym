import type {
  AcademiaNaPlataforma,
  CobrancaDaPlataforma,
  ModoEndereco,
  NovaAcademia,
  ResumoDaPlataforma,
  SaudeDaPlataforma,
  SessaoParaPermissao,
} from '@burpay/contracts';

/** Quem pede: a sessão da equipe da plataforma (permissão `academias:gerenciar`). */
export type ContextoDaPlataforma = SessaoParaPermissao;

export interface AcademiasDaPlataforma {
  resumo: ResumoDaPlataforma;
  academias: AcademiaNaPlataforma[];
}

/** Painel da plataforma (super-admin, PRD · Painel da plataforma). */
export interface PlataformaService {
  academias(ctx: ContextoDaPlataforma): Promise<AcademiasDaPlataforma>;
  /** F12: cria a academia em implantação e convida o dono. */
  criarAcademia(ctx: ContextoDaPlataforma, nova: NovaAcademia): Promise<AcademiaNaPlataforma>;
  /** Suspender ou reativar. O app do aluno segue até a decisão do sucesso do cliente. */
  mudarSituacao(
    ctx: ContextoDaPlataforma,
    academiaId: string,
    situacao: 'ativa' | 'suspensa',
  ): Promise<AcademiaNaPlataforma>;
  /** Troca subdomínio ↔ caminho. Quem instalou o app precisa instalar de novo. */
  mudarEndereco(
    ctx: ContextoDaPlataforma,
    academiaId: string,
    modo: ModoEndereco,
  ): Promise<AcademiaNaPlataforma>;
  cobranca(ctx: ContextoDaPlataforma): Promise<CobrancaDaPlataforma>;
  /** Reenvia a cobrança da fatura ao dono. */
  cobrar(ctx: ContextoDaPlataforma, faturaId: string): Promise<void>;
  saude(ctx: ContextoDaPlataforma): Promise<SaudeDaPlataforma>;
  /** Pede ao dono o acesso assistido (somente leitura, 2 h, fica no histórico da academia). */
  pedirAcesso(ctx: ContextoDaPlataforma, chamadoId: string): Promise<void>;
  responder(ctx: ContextoDaPlataforma, chamadoId: string): Promise<void>;
}
