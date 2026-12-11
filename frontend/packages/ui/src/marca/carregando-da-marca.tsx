'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { carregandoDaMarca, type Marca } from '@burpay/contracts';
import { LogoAnimada } from './logo-animada';
import { CARREGANDO_ATRASO_MS } from './tempo';

export interface CarregandoDaMarcaProps {
  marca: Marca;
  /** "Atualizando a agenda". */
  texto: string;
  /** O esqueleto da tela. */
  children?: ReactNode;
  /** Espera curta não mostra o símbolo (padrão: 400 ms). */
  atrasoMs?: number;
}

/**
 * Carregando com o símbolo da academia batendo asas acima do esqueleto (ADR 0023). Só aparece em
 * esperas acima de 400 ms; sem as camadas do símbolo (ou com "padrão"), fica só o esqueleto.
 */
export function CarregandoDaMarca({
  marca,
  texto,
  children,
  atrasoMs = CARREGANDO_ATRASO_MS,
}: CarregandoDaMarcaProps) {
  const [visivel, setVisivel] = useState(atrasoMs <= 0);
  useEffect(() => {
    if (atrasoMs <= 0) return;
    const id = setTimeout(() => setVisivel(true), atrasoMs);
    return () => clearTimeout(id);
  }, [atrasoMs]);

  const simbolo = carregandoDaMarca(marca) === 'simbolo' ? marca.logos?.simbolo : undefined;
  return (
    <div role="status" aria-label={texto} className="flex flex-col gap-3">
      {simbolo && visivel ? (
        <div className="flex flex-col items-center gap-2 py-2" data-carregando-da-marca="">
          <LogoAnimada
            camadas={marca.camadasSimbolo}
            src={simbolo}
            alt=""
            animacao="batida"
            className="w-[104px]"
          />
          <span className="text-[14px] text-text-muted">{texto}</span>
        </div>
      ) : null}
      {children}
    </div>
  );
}
