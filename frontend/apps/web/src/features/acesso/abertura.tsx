'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TelaDeAbertura } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { propsDaAbertura } from '@/features/abertura/apresentacao';
import { useSemMovimento } from '@/lib/movimento';

/**
 * /welcome: abertura com a marca da academia para quem ainda não entrou (ADR 0022).
 * Toque em qualquer lugar ou espere: segue para entrar.
 */
export function Abertura() {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const props = propsDaAbertura(academia.marca, useSemMovimento());
  const destino = sessao ? '/' : '/sign-in';

  useEffect(() => {
    const t = setTimeout(() => router.replace(rota(destino)), props.duracaoMs);
    return () => clearTimeout(t);
  }, [router, rota, destino, props.duracaoMs]);

  return (
    <main className="relative">
      <h1 className="sr-only">{academia.marca.nome}</h1>
      <p role="status" className="sr-only">
        Abrindo o app
      </p>
      <TelaDeAbertura {...props} />
      <LinkAcademia href={destino} aria-label="Entrar" className="absolute inset-0 z-10" />
    </main>
  );
}
