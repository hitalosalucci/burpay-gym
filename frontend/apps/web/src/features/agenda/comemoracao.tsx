'use client';

import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { AulaParaAluno } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { TransicaoDeMarca } from '@burpay/ui';
import { formatarDiaCurto, formatarHora } from '@burpay/ui/formatos';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useSemMovimento } from '@/lib/movimento';

/** O que a comemoração precisa da aula. */
export type AulaComemorada = Pick<AulaParaAluno, 'inicio' | 'coach'>;

type Pedido =
  | { momento: 'depoisDoCheckin'; aula: AulaComemorada }
  | { momento: 'aoSalvarResultado'; detalhe: string };

// A comemoração sobrevive à troca de tela (o início leva para a agenda logo depois do check-in).
let atual: Pedido | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((o) => o());

/** Pede a comemoração da marca depois de um check-in feito (ADR 0023). */
export function comemorarCheckin(aula: AulaComemorada) {
  atual = { momento: 'depoisDoCheckin', aula };
  avisar();
}

/** Pede a comemoração da marca depois de salvar um resultado (só se a academia ligou). */
export function comemorarResultado(detalhe: string) {
  atual = { momento: 'aoSalvarResultado', detalhe };
  avisar();
}

function assinar(o: () => void) {
  ouvintes.add(o);
  return () => ouvintes.delete(o);
}

/**
 * Sobreposição "CHECK-IN FEITO" ou "RESULTADO SALVO" com o símbolo voando, só nas academias que
 * ligaram esse momento na marca. Fica no layout do aluno; um toque fecha.
 */
export function ComemoracaoDaMarca() {
  const pedido = useSyncExternalStore(
    assinar,
    () => atual,
    () => null,
  );
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const semMovimento = useSemMovimento();
  if (!pedido || !academia.marca.transicao?.momentos[pedido.momento]) return null;
  let titulo = 'RESULTADO SALVO';
  let detalhe = pedido.momento === 'aoSalvarResultado' ? pedido.detalhe : '';
  if (pedido.momento === 'depoisDoCheckin') {
    const { aula } = pedido;
    const dia = diaISO(aula.inicio) === diaISO(agora) ? 'Hoje' : formatarDiaCurto(aula.inicio);
    titulo = 'CHECK-IN FEITO';
    detalhe = `${dia}, ${formatarHora(aula.inicio)} · Coach ${aula.coach.apelido}`;
  }
  // No body, acima da folha da aula (que também abre em portal).
  return createPortal(
    <TransicaoDeMarca
      marca={academia.marca}
      titulo={titulo}
      detalhe={detalhe}
      semMovimento={semMovimento}
      aoTerminar={() => {
        atual = null;
        avisar();
      }}
    />,
    document.body,
  );
}
