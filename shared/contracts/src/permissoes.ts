import { z } from 'zod';
import { PerfilAcademia, type Perfil } from './pessoa';

/** Permissões são verbos sobre recursos (ADR 0014). */
export const Permissao = z.enum([
  'agenda:ver',
  'checkin:fazer',
  'plano:pagar',
  'checkin:encaixar',
  'chamada:marcar',
  'wod:editar',
  'alunos:ver',
  'alunos:editar',
  'financeiro:ver',
  'pagamentos:baixar',
  'avisos:publicar',
  'eventos:gerenciar',
  'grade:editar',
  'regras:editar',
  'marca:editar',
  'equipe:gerenciar',
  'academias:gerenciar',
]);
export type Permissao = z.infer<typeof Permissao>;

const TODAS_DA_ACADEMIA: Permissao[] = Permissao.options.filter(
  (p) => !['academias:gerenciar', 'checkin:fazer', 'plano:pagar', 'agenda:ver'].includes(p),
);

/** Padrão de cada perfil. Cada academia pode liberar ou bloquear algumas por perfil ou por pessoa. */
export const PERMISSOES_POR_PERFIL: Record<Perfil, readonly Permissao[]> = {
  aluno: ['agenda:ver', 'checkin:fazer', 'plano:pagar'],
  professor: ['chamada:marcar', 'wod:editar', 'alunos:ver', 'avisos:publicar'],
  recepcao: [
    'chamada:marcar',
    'checkin:encaixar',
    'alunos:ver',
    'alunos:editar',
    'pagamentos:baixar',
  ],
  dono: TODAS_DA_ACADEMIA,
  superadmin: ['academias:gerenciar'],
};

/**
 * Permissões que o dono pode ligar ou desligar para a equipe (PRD, "Configurável").
 * As demais são fixas do perfil.
 */
export const PERMISSOES_CONFIGURAVEIS: Record<'professor' | 'recepcao', readonly Permissao[]> = {
  professor: [
    'checkin:encaixar',
    'alunos:editar',
    'eventos:gerenciar',
    'avisos:publicar',
    'financeiro:ver',
  ],
  recepcao: ['eventos:gerenciar', 'grade:editar', 'avisos:publicar'],
};

export const Ajuste = z.object({
  liberar: z.array(Permissao).default([]),
  bloquear: z.array(Permissao).default([]),
});
export type Ajuste = z.infer<typeof Ajuste>;

/** Liberações e bloqueios por perfil, definidos pelo dono no menu Equipe. */
export const Liberacoes = z.partialRecord(PerfilAcademia, Ajuste);
export type Liberacoes = z.infer<typeof Liberacoes>;

/** O mínimo que `pode()` precisa saber da sessão. */
export interface SessaoParaPermissao {
  perfilAtivo: Perfil;
  /** Ajustes da academia por perfil. */
  liberacoes?: Liberacoes | undefined;
  /** Exceções da própria pessoa (prevalecem sobre as do perfil). */
  excecoes?: Ajuste | undefined;
}

/** Permissões efetivas: padrão do perfil + ajustes da academia + exceções da pessoa. */
export function permissoesEfetivas(sessao: SessaoParaPermissao): Set<Permissao> {
  const efetivas = new Set<Permissao>(PERMISSOES_POR_PERFIL[sessao.perfilAtivo]);
  const perfil = sessao.perfilAtivo;
  if (perfil === 'professor' || perfil === 'recepcao') {
    const permitidas = PERMISSOES_CONFIGURAVEIS[perfil];
    const aplicar = (ajuste: Ajuste | undefined) => {
      if (!ajuste) return;
      for (const p of ajuste.liberar) if (permitidas.includes(p)) efetivas.add(p);
      for (const p of ajuste.bloquear) if (permitidas.includes(p)) efetivas.delete(p);
    };
    aplicar(sessao.liberacoes?.[perfil]);
    aplicar(sessao.excecoes);
  }
  return efetivas;
}

/** A única função que decide acesso. Telas nunca comparam o nome do perfil. */
export function pode(
  sessao: SessaoParaPermissao | null | undefined,
  permissao: Permissao,
): boolean {
  if (!sessao) return false;
  return permissoesEfetivas(sessao).has(permissao);
}

/** Área (shell) que cada perfil abre ao entrar no `/` da academia. */
export function areaInicial(
  perfil: Perfil,
): '/' | '/coach' | '/front-desk' | '/dashboard' | '/admin' {
  const areas = {
    aluno: '/',
    professor: '/coach',
    recepcao: '/front-desk',
    dono: '/dashboard',
    superadmin: '/admin',
  } as const;
  return areas[perfil];
}
