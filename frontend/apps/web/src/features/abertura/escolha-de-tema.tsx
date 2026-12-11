'use client';

import { useState } from 'react';
import type { Tema } from '@burpay/contracts';
import { Segmented } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { aplicarTema, gravarTemaEscolhido, NOME_COOKIE_TEMA } from '@/lib/academia/tema';
import { useDoNavegador } from '@/lib/movimento';

const lerCookie = (): Tema | null => {
  const m = document.cookie.match(new RegExp(`(?:^|; )${NOME_COOKIE_TEMA}=(claro|escuro)`));
  return (m?.[1] as Tema | undefined) ?? null;
};

/**
 * Tema do app: começa no da academia e o aluno troca (ADR 0022). Escolher o mesmo da academia
 * apaga a escolha, para uma troca futura da academia valer.
 */
export function EscolhaDeTema() {
  const { academia } = useAcademiaAtual();
  const doBox = academia.marca.tema;
  const gravada = useDoNavegador<Tema | null>(lerCookie, null);
  const [mudada, setMudada] = useState<Tema | null>(null);
  const tema = mudada ?? gravada ?? doBox;

  function mudar(novo: Tema) {
    setMudada(novo);
    aplicarTema(academia.marca, novo);
    gravarTemaEscolhido(academia.endereco, novo === doBox ? null : novo);
  }

  return (
    <section aria-labelledby="titulo-tema" className="flex flex-col gap-2">
      <h2 id="titulo-tema" className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted">
        TEMA DO APP
      </h2>
      <Segmented
        rotulo="Tema do app"
        valor={tema}
        aoMudar={mudar}
        opcoes={[
          { valor: 'escuro', rotulo: 'Escuro' },
          { valor: 'claro', rotulo: 'Claro' },
        ]}
      />
    </section>
  );
}
