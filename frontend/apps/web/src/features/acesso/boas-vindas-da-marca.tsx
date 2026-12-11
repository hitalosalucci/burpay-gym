'use client';

import { Button, FundoDeMarca, LogoAnimada } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';

/**
 * /welcome com a tela de entrada da marca (ADR 0023): logo oficial parada no topo, fogo atrás e
 * os dois caminhos embaixo (entrar ou criar a conta; o convite chega por link), sobre o véu escuro (texto nunca direto sobre a chama).
 */
export function BoasVindasDaMarca() {
  const { academia } = useAcademiaAtual();
  const m = academia.marca;
  return (
    <FundoDeMarca marca={m} tipo="entrada" className="min-h-dvh">
      <main className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-[max(72px,env(safe-area-inset-top))] pb-[max(32px,env(safe-area-inset-bottom))]">
        <h1 className="sr-only">{m.nome}</h1>
        {m.logos ? (
          <LogoAnimada
            src={m.logos.oficial}
            camadas={m.camadasAsas}
            alt={m.nome}
            animacao="parada"
            className="mx-auto w-[min(82vw,320px)]"
          />
        ) : null}
        <div className="mt-auto flex flex-col gap-3">
          {m.frase ? (
            <p className="m-0 mb-3 text-center font-display text-[17px] font-bold tracking-[6px] uppercase">
              {m.frase}
            </p>
          ) : null}
          <Button
            render={<LinkAcademia href="/sign-in" />}
            className="shadow-[0_8px_28px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          >
            ENTRAR
          </Button>
          <Button
            variante="secundario"
            render={<LinkAcademia href="/sign-up/account" />}
            className="bg-[color-mix(in_srgb,var(--marca-noite)_60%,transparent)]"
          >
            Quero treinar aqui
          </Button>
        </div>
      </main>
    </FundoDeMarca>
  );
}
