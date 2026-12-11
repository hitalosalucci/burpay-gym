import { pode, type Permissao, type SessaoParaPermissao } from '@burpay/contracts';

/** Permissão de entrada de cada área (ADR 0014). Basta uma. */
export const ENTRADA_DA_AREA = {
  aluno: ['agenda:ver'],
  equipe: ['chamada:marcar', 'checkin:encaixar'],
  gestao: ['financeiro:ver', 'regras:editar', 'marca:editar', 'equipe:gerenciar'],
  admin: ['academias:gerenciar'],
} as const satisfies Record<string, readonly Permissao[]>;

export type Area = keyof typeof ENTRADA_DA_AREA;

export function podeEntrar(sessao: SessaoParaPermissao | null | undefined, area: Area): boolean {
  return ENTRADA_DA_AREA[area].some((p) => pode(sessao, p));
}

/** Tela inicial de cada perfil, para a troca de perfil (rota, não decide acesso). */
export const INICIO_DO_PERFIL = {
  aluno: '/',
  professor: '/coach',
  recepcao: '/front-desk',
  dono: '/dashboard',
} as const;

export const NOME_DO_PERFIL = {
  aluno: 'Aluno',
  professor: 'Professor',
  recepcao: 'Recepção',
  dono: 'Dono',
} as const;
