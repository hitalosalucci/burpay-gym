'use client';

import { BrandMark, LogoAnimada } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';

/** Sigla, nome e unidade da academia no topo das telas de acesso. */
export function CabecalhoDaAcademia() {
  const { academia } = useAcademiaAtual();
  const m = academia.marca;
  // Logo oficial (ADR 0023): no topo do login, parada, com 210 px.
  if (m.logos)
    return (
      <header className="flex justify-center">
        <h1 className="sr-only">{m.nome}</h1>
        <LogoAnimada
          src={m.logos.oficial}
          camadas={m.camadasAsas}
          alt=""
          animacao="parada"
          className="w-[210px]"
        />
      </header>
    );
  return (
    <header className="flex items-center gap-3">
      <BrandMark sigla={m.sigla} tamanho="medio" />
      <span className="flex flex-col">
        <span className="font-display text-[22px] leading-none font-extrabold uppercase">
          {m.nome}
        </span>
        <span className="text-[13px] text-text-muted">{m.unidade}</span>
      </span>
    </header>
  );
}

/** Rota interna segura para voltar depois de entrar (nada de outro domínio). */
export function destinoSeguro(volta: string | null | undefined): string {
  if (!volta || !volta.startsWith('/') || volta.startsWith('//') || volta.includes('\\'))
    return '/';
  return volta;
}
