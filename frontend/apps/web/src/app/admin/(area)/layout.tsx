import type { ReactNode } from 'react';
import { SemAcessoDaPlataforma } from '@/componentes/estados/sem-acesso-plataforma';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { podeEntrar } from '@/lib/acesso';

export default async function LayoutAreaAdmin({ children }: { children: ReactNode }) {
  const sessao = await sessaoDoServidor(null);
  if (!podeEntrar(sessao, 'admin')) return <SemAcessoDaPlataforma />;
  return children;
}
