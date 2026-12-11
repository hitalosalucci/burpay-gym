import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { academiaDoServidor } from '@/data/academias/academias.servidor';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { pode, type PerfilAcademia, type Permissao } from '@burpay/contracts';
import { INICIO_DO_PERFIL, podeEntrar, type Area } from '@/lib/acesso';
import { SemAcesso } from './estados/sem-acesso';

const NOMES: Record<Area, string> = {
  aluno: 'Aluno',
  equipe: 'Equipe',
  gestao: 'Gestão',
  admin: 'Super-admin',
};

/** Layout de grupo: sem a permissão de entrada da área, mostra "Sem acesso" (ADR 0014). */
export async function GuardaDeArea({
  slug,
  area,
  children,
}: {
  slug: string;
  area: Exclude<Area, 'admin'>;
  children: ReactNode;
}) {
  const academia = await academiaDoServidor(slug);
  if (!academia) notFound();
  const sessao = await sessaoDoServidor(academia.id);
  if (!podeEntrar(sessao, area)) {
    const atual = (sessao?.perfilAtivo ?? null) as PerfilAcademia | null;
    const trocarPara =
      (sessao?.perfis.find(
        (p) => p !== atual && podeEntrar({ ...sessao, perfilAtivo: p }, area),
      ) as PerfilAcademia | undefined) ?? null;
    return (
      <SemAcesso
        nomeCurto={academia.marca.nomeCurto}
        area={NOMES[area]}
        atual={atual}
        trocarPara={trocarPara}
        inicio={atual && atual in INICIO_DO_PERFIL ? INICIO_DO_PERFIL[atual] : null}
      />
    );
  }
  return children;
}

/**
 * Página que pede uma permissão além da entrada da área (ex.: montar WOD pede `wod:editar`).
 * Sem ela, "Sem acesso" com a troca de perfil quando outro perfil da conta pode.
 */
export async function GuardaDePermissao({
  slug,
  permissao,
  nome,
  children,
}: {
  slug: string;
  permissao: Permissao;
  /** Nome curto do que a página faz ("Treinos", "Cobranças"). */
  nome: string;
  children: ReactNode;
}) {
  const academia = await academiaDoServidor(slug);
  if (!academia) notFound();
  const sessao = await sessaoDoServidor(academia.id);
  if (pode(sessao, permissao)) return children;
  const atual = (sessao?.perfilAtivo ?? null) as PerfilAcademia | null;
  const trocarPara =
    (sessao?.perfis.find((p) => p !== atual && pode({ ...sessao, perfilAtivo: p }, permissao)) as
      PerfilAcademia | undefined) ?? null;
  return (
    <SemAcesso
      nomeCurto={academia.marca.nomeCurto}
      area={nome}
      atual={atual}
      trocarPara={trocarPara}
      inicio={atual && atual in INICIO_DO_PERFIL ? INICIO_DO_PERFIL[atual] : null}
    />
  );
}
