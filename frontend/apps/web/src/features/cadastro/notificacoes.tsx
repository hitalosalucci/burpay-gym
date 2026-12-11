'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Banner, Button, cn } from '@burpay/ui';
import { Cartao, Megafone, Pessoas, Relogio, Sino, type Icone } from '@burpay/ui/icones';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';

const ITENS: { titulo: (curto: string) => string; texto: string; cor: string; icone: Icone }[] = [
  {
    titulo: () => 'Lembrete da aula',
    texto: '2 h antes, com o WOD do dia',
    cor: 'bg-notice-class',
    icone: Relogio,
  },
  {
    titulo: () => 'Vaga liberada na fila',
    texto: 'Você entra sozinho e recebe aviso',
    cor: 'bg-notice-reminder',
    icone: Pessoas,
  },
  {
    titulo: () => 'Mensalidade',
    texto: '3 dias antes de vencer e no dia',
    cor: 'bg-notice-payment',
    icone: Cartao,
  },
  {
    titulo: (c) => `Avisos da ${c}`,
    texto: 'Feriados, eventos e mudanças de horário',
    cor: 'bg-notice-general',
    icone: Megafone,
  },
];

/** Depois do cadastro: pede permissão de avisos, explicando o que chega. */
export function Notificacoes() {
  const { academia } = useAcademiaAtual();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const [negado, setNegado] = useState(false);
  const [pedindo, setPedindo] = useState(false);

  async function ativar() {
    if (typeof Notification === 'undefined') {
      router.push(rota('/instalar'));
      return;
    }
    setPedindo(true);
    const r = await Notification.requestPermission().catch(() => 'denied' as const);
    setPedindo(false);
    if (r === 'denied') {
      setNegado(true);
      return;
    }
    router.push(rota('/instalar'));
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-8 pb-7">
      <div
        aria-hidden
        className="mt-6 flex size-[88px] items-center justify-center rounded-card bg-accent text-on-accent"
      >
        <Sino tamanho={44} espessura={2.2} />
      </div>
      <h1 className="m-0 font-display text-[58px] leading-[.9] font-extrabold">
        NÃO PERCA
        <br />A AULA
      </h1>
      <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
        Avisamos só o que muda o seu treino. Nada de propaganda.
      </p>
      <ul className="m-0 flex list-none flex-col p-0">
        {ITENS.map((i) => (
          <li
            key={i.texto}
            className="flex items-center gap-3 border-0 border-t border-solid border-border py-3"
          >
            <span
              aria-hidden
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-[calc(var(--r-card)/2)] text-on-notice',
                i.cor,
              )}
            >
              <i.icone tamanho={18} />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold">
                {i.titulo(academia.marca.nomeCurto)}
              </span>
              <span className="text-[13px] text-text-muted">{i.texto}</span>
            </span>
          </li>
        ))}
      </ul>
      {negado ? (
        <Banner tom="atencao" anunciar titulo="Avisos bloqueados no navegador.">
          Para receber, libere as notificações nos ajustes do celular.
        </Banner>
      ) : null}
      <div className="mt-auto flex flex-col gap-2">
        <p className="m-0 text-center text-[13px] leading-[1.4] text-text-muted">
          Você muda isso quando quiser em Conta › Notificações.
        </p>
        {negado ? (
          <Button bloco render={<LinkAcademia href="/instalar" />}>
            CONTINUAR
          </Button>
        ) : (
          <Button bloco carregando={pedindo} onClick={() => void ativar()}>
            ATIVAR AVISOS
          </Button>
        )}
        <Button variante="fantasma" bloco render={<LinkAcademia href="/instalar" />}>
          Agora não
        </Button>
      </div>
    </main>
  );
}
