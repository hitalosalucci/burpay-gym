'use client';

import { useEffect, useState } from 'react';

interface Bateria extends EventTarget {
  level: number;
  charging: boolean;
}

/**
 * O fogo para quando o app vai para o segundo plano ou com a bateria abaixo de 20% sem carregar
 * (ADR 0023). Vira `data-pausado` no palco.
 */
export function usePalcoPausado(): boolean {
  const [escondido, setEscondido] = useState(false);
  const [bateriaFraca, setBateriaFraca] = useState(false);

  useEffect(() => {
    const ver = () => setEscondido(document.hidden);
    ver();
    document.addEventListener('visibilitychange', ver);
    return () => document.removeEventListener('visibilitychange', ver);
  }, []);

  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<Bateria> };
    if (!nav.getBattery) return;
    let bateria: Bateria | null = null;
    let ativo = true;
    const ver = () => {
      if (ativo && bateria) setBateriaFraca(bateria.level < 0.2 && !bateria.charging);
    };
    nav
      .getBattery()
      .then((b) => {
        bateria = b;
        ver();
        b.addEventListener('levelchange', ver);
        b.addEventListener('chargingchange', ver);
      })
      .catch(() => {});
    return () => {
      ativo = false;
      bateria?.removeEventListener('levelchange', ver);
      bateria?.removeEventListener('chargingchange', ver);
    };
  }, []);

  return escondido || bateriaFraca;
}

/** Aparelhos fracos (até 4 núcleos) recebem metade das brasas. */
export function useQuantasBrasas(): number {
  const [quantas, setQuantas] = useState(20);
  useEffect(() => {
    if ((navigator.hardwareConcurrency ?? 8) <= 4) setQuantas(10);
  }, []);
  return quantas;
}
