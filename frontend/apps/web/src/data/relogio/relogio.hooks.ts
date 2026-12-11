'use client';

import { useEffect, useState } from 'react';
import { agora } from './index';

/**
 * "Agora" para a tela: muda a cada minuto e quando a barra de desenvolvimento mexe no relógio
 * simulado. Com `segundos`, atualiza a cada segundo (contagem regressiva).
 */
export function useAgora({ segundos = false }: { segundos?: boolean } = {}): Date {
  const [t, setT] = useState(agora);
  useEffect(() => {
    const atualizar = () => setT(agora());
    const passo = segundos ? 1000 : 30 * 1000;
    const i = setInterval(atualizar, passo);
    window.addEventListener('burpay:relogio', atualizar);
    return () => {
      clearInterval(i);
      window.removeEventListener('burpay:relogio', atualizar);
    };
  }, [segundos]);
  return t;
}
