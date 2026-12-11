'use client';

import type { ReactNode } from 'react';
import type { AcaoComAluno, AlunoNaGestao, TomDaSituacao } from '@burpay/contracts';
import { cn } from '@burpay/ui';
import { formatarPreco } from '@burpay/ui/formatos';
import { Alerta, Cadeado, CheckCirculo, Info, Relogio, type Icone } from '@burpay/ui/icones';

/** Cor e ícone de cada tom: estado nunca só por cor. */
export const TOM: Record<TomDaSituacao, { texto: string; fundo: string; icone: Icone }> = {
  perigo: { texto: 'text-danger', fundo: 'bg-danger', icone: Alerta },
  atencao: { texto: 'text-warning', fundo: 'bg-warning', icone: Relogio },
  info: { texto: 'text-info', fundo: 'bg-info', icone: Info },
  neutro: { texto: 'text-text-muted', fundo: 'bg-text-muted', icone: CheckCirculo },
};

/** Situação do aluno com ícone e rótulo. */
export function SituacaoDoAluno({ a, className }: { a: AlunoNaGestao; className?: string }) {
  const ok = a.situacao.chave === 'em-dia';
  const Icone =
    a.situacao.chave === 'bloqueado' ? Cadeado : ok ? CheckCirculo : TOM[a.situacao.tom].icone;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[14px] font-semibold',
        ok ? 'text-success' : TOM[a.situacao.tom].texto,
        className,
      )}
    >
      <Icone tamanho={16} />
      {a.situacao.texto}
    </span>
  );
}

export const ROTULO_DA_ACAO: Record<AcaoComAluno, string> = {
  abrir: 'Ver aluno',
  cobrar: 'Cobrar',
  aviso: 'Mandar aviso',
  renovar: 'Oferecer renovação',
};

/** Para onde cada ação leva (rotas internas da academia). */
export function destinoDaAcao(a: AlunoNaGestao): string {
  switch (a.acao) {
    case 'cobrar':
      return `/dashboard/finance?student=${a.contaId}`;
    case 'aviso':
      return '/dashboard/notices/new?audience=at-risk';
    default:
      return `/coach/students/${a.contaId}`;
  }
}

/** "R$ 31.480": valores do painel sem centavos quando redondos. */
export const reais = (centavos: number) => formatarPreco(Math.round(centavos / 100) * 100);

/** Média com uma casa e vírgula: 2,6. */
export const decimal = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Número grande de um indicador, com rótulo e linha de apoio. */
export function Indicador({
  rotulo,
  valor,
  apoio,
  tomDoApoio,
  barra,
  className,
}: {
  rotulo: string;
  valor: ReactNode;
  apoio?: ReactNode;
  tomDoApoio?: 'sucesso' | 'perigo' | 'atencao';
  /** % de uma barra de progresso logo abaixo do número. */
  barra?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1.5 rounded-card border border-solid border-border bg-surface p-4',
        className,
      )}
    >
      <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
        {rotulo}
      </span>
      <span className="font-display text-[34px] leading-none font-extrabold tabular-nums lg:text-[40px]">
        {valor}
      </span>
      {barra !== undefined ? (
        <span
          className="block h-1.5 overflow-hidden bg-border"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={barra}
          aria-label={rotulo}
        >
          <span
            className="block h-full bg-accent transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${Math.min(100, barra)}%` }}
          />
        </span>
      ) : null}
      {apoio ? (
        <span
          className={cn(
            'text-[13px] leading-[1.35]',
            tomDoApoio === 'sucesso'
              ? 'text-success'
              : tomDoApoio === 'perigo'
                ? 'text-danger'
                : tomDoApoio === 'atencao'
                  ? 'text-warning'
                  : 'text-text-muted',
          )}
        >
          {apoio}
        </span>
      ) : null}
    </div>
  );
}

/** Baixa um CSV (separado por ponto e vírgula, como o Excel em pt-BR abre). */
export function baixarCsv(nome: string, linhas: (string | number)[][]) {
  const texto = linhas
    .map((l) =>
      l
        .map((c) => {
          const s = String(c);
          return /[";\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
        })
        .join(';'),
    )
    .join('\n');
  const url = URL.createObjectURL(new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

/** "2026-12-01" → "2026-12-31". */
export function ultimoDiaDoMes(mes: string): string {
  const [a, m] = mes.split('-').map(Number) as [number, number];
  const bissexto = (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
  const dias = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]!;
  return `${mes.slice(0, 7)}-${dias}`;
}

/** Botões que ligam e desligam (vários escolhidos), com check e aria-pressed. */
export function Alternaveis<V extends string>({
  rotulo,
  opcoes,
  valores,
  aoMudar,
}: {
  rotulo: string;
  opcoes: readonly { valor: V; rotulo: string }[];
  valores: readonly V[];
  aoMudar: (valores: V[]) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="mb-2 text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
        {rotulo}
      </legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => {
          const ligado = valores.includes(o.valor);
          return (
            <button
              key={o.valor}
              type="button"
              aria-pressed={ligado}
              onClick={() =>
                aoMudar(ligado ? valores.filter((v) => v !== o.valor) : [...valores, o.valor])
              }
              className={cn(
                'flex h-11 min-w-[60px] items-center justify-center rounded-ctl border border-solid px-3 text-[15px] font-semibold tabular-nums transition-colors duration-150',
                ligado
                  ? 'border-text bg-text text-bg'
                  : 'border-border-strong bg-transparent text-text hover:bg-surface-raised',
              )}
            >
              {o.rotulo}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** "R$ 289,90" ou "289" → centavos; null sem número. */
export function lerReais(s: string): number | null {
  const limpo = s.replace(/[^\d,]/g, '');
  if (!limpo) return null;
  const [inteiro, frac = ''] = limpo.split(',');
  return Number(inteiro || '0') * 100 + Number((frac + '00').slice(0, 2));
}

/** Centavos → "289,90" para campos de valor. */
export const reaisNoCampo = (c: number) => (c / 100).toFixed(2).replace('.', ',');
