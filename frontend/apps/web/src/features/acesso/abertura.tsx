'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@burpay/ui';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';

/** Tempo da abertura antes de seguir sozinha para o login. */
export const DURACAO_DA_ABERTURA_MS = 1600;

/** Tamanho do nome: cabe na largura pela linha mais longa, até 104 px. */
function tamanhoDoNome(linhas: string[]): string {
  const maior = Math.max(...linhas.map((l) => l.length), 1);
  return `min(104px, ${(190 / maior).toFixed(1)}cqw)`;
}

/** Abertura com a marca da academia. Toque em qualquer lugar ou espere: segue para entrar. */
export function Abertura() {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const [cheia, setCheia] = useState(false);
  const m = academia.marca;
  const [l1 = '', ...resto] = m.nome.toUpperCase().split(' ');
  const l2 = resto.join(' ');
  const destino = sessao ? '/' : '/sign-in';

  useEffect(() => {
    const quadro = requestAnimationFrame(() => setCheia(true));
    const t = setTimeout(() => router.replace(rota(destino)), DURACAO_DA_ABERTURA_MS);
    return () => {
      cancelAnimationFrame(quadro);
      clearTimeout(t);
    };
  }, [router, rota, destino]);

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-accent px-6 pt-12 pb-8 text-on-accent">
      <span
        aria-hidden
        className="absolute top-[120px] -right-[60px] size-[260px] rounded-full border-[28px] border-solid border-on-accent opacity-[.08]"
      />
      <span
        aria-hidden
        className="absolute top-[200px] right-5 size-[100px] rounded-full border-[20px] border-solid border-on-accent opacity-[.08]"
      />
      <LinkAcademia href={destino} aria-label="Entrar" className="absolute inset-0 z-10" />

      <p className="m-0 text-[13px] font-semibold tracking-[1px] uppercase">
        {m.unidade} · {m.cidade}
      </p>

      <div className="@container relative flex flex-1 flex-col justify-center gap-[18px]">
        <BrandMark sigla={m.sigla} tamanho="grande" invertido />
        <h1
          className="m-0 font-display leading-[.84] font-extrabold tracking-[-1px] italic"
          style={{ fontSize: tamanhoDoNome([l1, l2]) }}
        >
          {l1}
          {l2 ? (
            <>
              <br />
              {l2}
            </>
          ) : null}
        </h1>
        <p className="m-0 text-[19px] font-semibold">{m.frase}</p>
      </div>

      <div className="relative flex flex-col gap-[18px]">
        <div
          role="progressbar"
          aria-label="Abrindo o app"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={cheia ? 100 : 0}
          className="h-1 bg-on-accent/20"
        >
          <div
            className="h-1 bg-on-accent transition-[width] ease-linear motion-reduce:transition-none"
            style={{
              width: cheia ? '100%' : '8%',
              transitionDuration: `${DURACAO_DA_ABERTURA_MS}ms`,
            }}
          />
        </div>
        <p className="m-0 flex items-center gap-1.5 text-[12px] font-semibold">
          feito com
          <span className="font-display text-[15px] font-extrabold italic">BURPAY</span>
          <span className="border-[1.5px] border-solid border-current px-[3px] font-display text-[10px] font-bold">
            GYM
          </span>
        </p>
      </div>
    </main>
  );
}
