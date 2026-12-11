'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@burpay/ui';
import { useFazerCheckin } from '@/data/agenda/agenda.hooks';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { codigoDoErro, textoDoErro } from '@/lib/erros';
import { comemorarCheckin, type AulaComemorada } from './comemoracao';

export type ResultadoDoCheckin = 'feito' | 'guardado' | 'limite' | 'erro';

/**
 * Check-in a partir de qualquer tela. Sem internet, guarda e envia quando voltar (ADR 0005).
 * Limite do plano, sem plano ou bloqueio levam para a tela de limite, com as saídas.
 */
export function useAcaoDeCheckin() {
  const checkin = useFazerCheckin();
  const semInternet = useSemInternet();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();

  /** Com `aula`, o check-in feito mostra a comemoração da marca, se a academia usa (ADR 0023). */
  async function fazer(aulaId: string, aula?: AulaComemorada): Promise<ResultadoDoCheckin> {
    const pedido = checkin.fazer(aulaId);
    if (semInternet) {
      pedido.catch(() => undefined);
      mostrar({ texto: 'Check-in guardado. Enviamos quando a internet voltar.' });
      return 'guardado';
    }
    try {
      await pedido;
      if (aula) comemorarCheckin(aula);
      return 'feito';
    } catch (e) {
      const codigo = codigoDoErro(e);
      if (
        codigo === 'PLANO_LIMITE_SEMANAL' ||
        codigo === 'SEM_PLANO' ||
        codigo === 'PLANO_BLOQUEADO'
      ) {
        router.push(rota(`/classes/${aulaId}/limit`));
        return 'limite';
      }
      mostrar({ texto: textoDoErro(e), tom: 'erro' });
      return 'erro';
    }
  }

  return { fazer, enviando: checkin.isPending && !semInternet };
}
