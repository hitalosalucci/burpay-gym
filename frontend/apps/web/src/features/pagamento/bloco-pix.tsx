'use client';

import { useEffect, useRef } from 'react';
import type { Pagamento, ReferenciaPagamento } from '@burpay/contracts';
import { Banner, Button, PixQr, Skeleton, useToast } from '@burpay/ui';
import { Copiar, Relogio } from '@burpay/ui/icones';
import { formatarReais } from '@burpay/ui/formatos';
import { useAcompanharPagamento, useGerarPix } from '@/data/pagamentos/pagamentos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { textoDoErro } from '@/lib/erros';

function restante(ate: string, agora: Date): string {
  const s = Math.max(0, Math.floor((Date.parse(ate) - agora.getTime()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export interface BlocoPixProps {
  referencia: ReferenciaPagamento;
  /** Texto embaixo ("Todo mês você recebe um novo Pix."). */
  nota?: string;
  aoPagar: (pagamento: Pagamento) => void;
}

/**
 * Pix: gera a cobrança, mostra QR e copia e cola, conta o prazo e acompanha até confirmar.
 * O valor vem do servidor pela referência; a tela não manda preço (ADR 0018).
 */
export function BlocoPix({ referencia, nota, aoPagar }: BlocoPixProps) {
  const gerar = useGerarPix();
  const acompanhar = useAcompanharPagamento(gerar.data?.id ?? null);
  const agora = useAgora({ segundos: true });
  const { mostrar } = useToast();
  const avisou = useRef(false);
  const ref = JSON.stringify(referencia);

  const { mutate: gerarPix } = gerar;
  // Gera uma vez por referência.
  useEffect(() => {
    gerarPix(JSON.parse(ref) as ReferenciaPagamento);
  }, [ref, gerarPix]);

  const p = acompanhar.data ?? gerar.data;
  useEffect(() => {
    if (p?.status === 'pago' && !avisou.current) {
      avisou.current = true;
      aoPagar(p);
    }
  }, [p, aoPagar]);

  if (gerar.isError) {
    return (
      <Banner
        tom="perigo"
        anunciar
        titulo="Não deu para gerar o Pix."
        acao={
          <Button variante="secundario" tamanho="pequeno" onClick={() => gerar.mutate(referencia)}>
            Tentar de novo
          </Button>
        }
      >
        {textoDoErro(gerar.error)}
      </Banner>
    );
  }
  if (!p || !p.pix) {
    return (
      <div
        aria-busy
        className="flex items-center gap-3.5 rounded-card border border-solid border-border bg-surface p-3.5"
      >
        <span className="sr-only">Gerando o Pix</span>
        <Skeleton className="size-[132px] shrink-0" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }
  if (p.status === 'expirado') {
    return (
      <Banner
        tom="atencao"
        icone={Relogio}
        anunciar
        titulo="O Pix expirou."
        acao={
          <Button variante="secundario" tamanho="pequeno" onClick={() => gerar.mutate(referencia)}>
            Gerar outro Pix
          </Button>
        }
      >
        Gere outro para pagar.
      </Banner>
    );
  }
  const pix = p.pix;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3.5 rounded-card border border-solid border-border bg-surface p-3.5">
        <PixQr codigo={pix.copiaECola} tamanho={132} className="shrink-0" />
        <div className="flex min-w-0 flex-col gap-2">
          <p className="m-0 text-[14px] leading-[1.4]">
            Pague {formatarReais(p.centavos)} no app do seu banco. Expira em{' '}
            <strong className="tabular-nums">{restante(pix.expiraEm, agora)}</strong>.
          </p>
          <Button
            variante="secundario"
            tamanho="pequeno"
            icone={<Copiar tamanho={18} />}
            onClick={async () => {
              await navigator.clipboard?.writeText(pix.copiaECola).catch(() => undefined);
              mostrar({ texto: 'Código Pix copiado.' });
            }}
          >
            Copiar código Pix
          </Button>
        </div>
      </div>
      {nota ? <p className="m-0 text-[13px] leading-[1.4] text-text-muted">{nota}</p> : null}
      <p
        role="status"
        className="m-0 flex h-14 items-center justify-center gap-2.5 rounded-ctl border border-solid border-border text-[15px] font-semibold text-text-muted"
      >
        <span
          className="size-2 animate-pulse rounded-full bg-accent motion-reduce:animate-none"
          aria-hidden
        />
        {p.status === 'pago' ? 'Pagamento confirmado' : 'Esperando o pagamento'}
      </p>
    </div>
  );
}
