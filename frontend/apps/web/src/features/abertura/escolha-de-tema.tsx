'use client';

import { useState } from 'react';
import type { Tema } from '@burpay/contracts';
import { Segmented } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { aplicarTema, gravarTemaEscolhido, NOME_COOKIE_TEMA } from '@/lib/academia/tema';
import { useDoNavegador } from '@/lib/movimento';

type Escolha = 'academia' | Tema;

const ler = (): Escolha => {
  const m = document.cookie.match(new RegExp(`(?:^|; )${NOME_COOKIE_TEMA}=(claro|escuro)`));
  return (m?.[1] as Tema | undefined) ?? 'academia';
};

/** Tema do app neste aparelho: o da academia (padrão), escuro ou claro (ADR 0022). */
export function EscolhaDeTema() {
  const { academia } = useAcademiaAtual();
  const gravada = useDoNavegador<Escolha>(ler, 'academia');
  const [mudada, setEscolha] = useState<Escolha | null>(null);
  const escolha = mudada ?? gravada;

  function mudar(nova: Escolha) {
    setEscolha(nova);
    const tema = nova === 'academia' ? academia.marca.tema : nova;
    aplicarTema(academia.marca, tema);
    gravarTemaEscolhido(academia.endereco, nova === 'academia' ? null : nova);
  }

  return (
    <section aria-labelledby="titulo-tema" className="flex flex-col gap-2">
      <h2 id="titulo-tema" className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted">
        TEMA DO APP
      </h2>
      <Segmented
        rotulo="Tema do app"
        valor={escolha}
        aoMudar={mudar}
        opcoes={[
          { valor: 'academia', rotulo: `Da ${academia.marca.nomeCurto}` },
          { valor: 'escuro', rotulo: 'Escuro' },
          { valor: 'claro', rotulo: 'Claro' },
        ]}
      />
      <p className="m-0 text-[13px] text-text-muted">Vale só para este aparelho.</p>
    </section>
  );
}
