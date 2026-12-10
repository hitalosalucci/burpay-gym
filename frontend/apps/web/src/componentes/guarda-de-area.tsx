import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { academiaDoServidor } from '@/data/academias/academias.servidor';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { podeEntrar, type Area } from '@/lib/acesso';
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
    return <SemAcesso nomeCurto={academia.marca.nomeCurto} area={NOMES[area]} />;
  }
  return children;
}
