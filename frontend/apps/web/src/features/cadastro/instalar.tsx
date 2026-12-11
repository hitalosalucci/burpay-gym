'use client';

import { useState, useSyncExternalStore } from 'react';
import { BrandMark, Button, Segmented, cn } from '@burpay/ui';
import { CompartilharIos, Mais, Reticencias, Celular, type Icone } from '@burpay/ui/icones';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { useAppInstalado, useInstalarDireto } from '@/lib/pwa/instalacao';

type Sistema = 'ios' | 'android';
const OUTROS = ['Fotos', 'Mapas', 'Notas', 'Banco', 'Música', 'Clima', '', 'Agenda'];

/** Depois do cadastro: como pôr o app na tela de início. No iPhone, os avisos dependem disso. */
export function Instalar() {
  const { academia } = useAcademiaAtual();
  const m = academia.marca;
  const android = useSyncExternalStore(
    () => () => undefined,
    () => /android/i.test(navigator.userAgent),
    () => false,
  );
  const [escolhido, setSistema] = useState<Sistema | null>(null);
  const sistema: Sistema = escolhido ?? (android ? 'android' : 'ios');
  const instalarDireto = useInstalarDireto();
  const instalado = useAppInstalado();

  const passos: { texto: string; icone: Icone }[] =
    sistema === 'ios'
      ? [
          { texto: 'No Safari, toque em Compartilhar, na barra de baixo.', icone: CompartilharIos },
          { texto: 'Role e toque em Adicionar à Tela de Início.', icone: Mais },
          { texto: `Abra a ${m.nomeCurto} pelo ícone novo e entre de novo.`, icone: Celular },
        ]
      : [
          { texto: 'No Chrome, toque no menu de três pontos.', icone: Reticencias },
          { texto: 'Toque em Instalar app ou Adicionar à tela inicial.', icone: Mais },
          { texto: `Abra a ${m.nomeCurto} pelo ícone novo.`, icone: Celular },
        ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] px-5 pt-6 pb-7">
      <h1 className="m-0 font-display text-[48px] leading-[.9] font-extrabold uppercase">
        A {m.nomeCurto} na sua
        <br />
        tela de início
      </h1>
      {instalado ? (
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          Pronto: você já está usando o app instalado.
        </p>
      ) : (
        <>
          <Segmented
            rotulo="Seu celular"
            valor={sistema}
            aoMudar={setSistema}
            opcoes={[
              { valor: 'ios', rotulo: 'iPhone' },
              { valor: 'android', rotulo: 'Android' },
            ]}
          />
          <div
            aria-hidden
            className="grid grid-cols-4 gap-3 rounded-card border border-solid border-border bg-surface p-3.5"
          >
            {OUTROS.map((n, i) =>
              n ? (
                <div key={n} className="flex flex-col items-center gap-1.5">
                  <div className="size-12 rounded-[12px] bg-surface-raised" />
                  <span className="text-[11px] text-text-muted">{n}</span>
                </div>
              ) : (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <BrandMark
                    sigla={m.sigla}
                    className="size-12 rounded-[12px] text-[24px] outline-2 outline-offset-3 outline-text outline-solid"
                  />
                  <span className="max-w-full truncate text-[11px] text-text">{m.nomeCurto}</span>
                </div>
              ),
            )}
          </div>
          <ol className="m-0 flex list-none flex-col p-0">
            {passos.map((p, i) => (
              <li
                key={p.texto}
                className="flex items-center gap-3.5 border-0 border-t border-solid border-border py-2.5"
              >
                <span
                  aria-hidden
                  className="w-[34px] shrink-0 font-display text-[36px] leading-none font-extrabold text-accent-ink"
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-[15px] leading-[1.4]">{p.texto}</span>
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-ctl border border-solid border-border-strong"
                >
                  <p.icone tamanho={20} />
                </span>
              </li>
            ))}
          </ol>
          {sistema === 'ios' ? (
            <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
              No iPhone, os avisos só chegam com o app na tela de início.
            </p>
          ) : null}
        </>
      )}
      <div className={cn('mt-auto flex flex-col gap-2')}>
        {instalarDireto && !instalado ? (
          <Button bloco onClick={() => void instalarDireto()}>
            INSTALAR AGORA
          </Button>
        ) : (
          <Button bloco render={<LinkAcademia href="/" />}>
            {instalado ? 'IR PARA O INÍCIO' : 'JÁ INSTALEI'}
          </Button>
        )}
        {instalado ? null : (
          <Button variante="fantasma" bloco render={<LinkAcademia href="/" />}>
            Fazer depois
          </Button>
        )}
      </div>
    </main>
  );
}
