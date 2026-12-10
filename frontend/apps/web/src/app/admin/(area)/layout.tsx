import type { ReactNode } from 'react';
import { SemAcesso } from '@/componentes/estados/sem-acesso';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { podeEntrar } from '@/lib/acesso';

export default async function LayoutAreaAdmin({ children }: { children: ReactNode }) {
  const sessao = await sessaoDoServidor(null);
  if (!podeEntrar(sessao, 'admin')) return <SemAcesso nomeCurto="Burpay Gym" area="Super-admin" />;
  return children;
}
