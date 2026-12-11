'use client';

import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { CobrancaNaGestao, ResumoFinanceiro } from '@burpay/contracts';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Segmented,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarMesAno, formatarReais } from '@burpay/ui/formatos';
import { Alerta, CheckCirculo, Relogio, Carteira } from '@burpay/ui/icones';
import { useFinanceiro, useReenviarPix } from '@/data/gestao/gestao.hooks';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Indicador, baixarCsv, reais, ultimoDiaDoMes } from './apresentacao';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const FILTROS = ['todas', 'atrasadas', 'receber', 'manuais'] as const;
type Filtro = (typeof FILTROS)[number];
const ROTULO_DO_FILTRO: [Filtro, string][] = [
  ['todas', 'Todas'],
  ['atrasadas', 'Atrasadas'],
  ['receber', 'A receber'],
  ['manuais', 'Manuais'],
];

const NA_ABA: Record<Filtro, (c: CobrancaNaGestao) => boolean> = {
  todas: () => true,
  atrasadas: (c) => c.situacao === 'atrasada',
  receber: (c) => c.situacao === 'agendada' || c.situacao === 'recebendo',
  manuais: (c) => c.situacao === 'manual',
};

/** Situação da cobrança com ícone, rótulo e cor. */
function Situacao({ c }: { c: CobrancaNaGestao }) {
  const [texto, cor, Icone] =
    c.situacao === 'atrasada'
      ? [
          `Atrasada · ${c.diasDeAtraso} ${c.diasDeAtraso === 1 ? 'dia' : 'dias'}`,
          'text-danger',
          Alerta,
        ]
      : c.situacao === 'paga'
        ? ['Paga', 'text-success', CheckCirculo]
        : c.situacao === 'manual'
          ? ['Paga · manual', 'text-success', CheckCirculo]
          : c.situacao === 'recebendo'
            ? ['Recebendo', 'text-text-muted', Carteira]
            : c.situacao === 'pix-enviado'
              ? ['Pix enviado', 'text-warning', Relogio]
              : ['Agendada', 'text-text-muted', Relogio];
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[14px] font-semibold', cor)}>
      <Icone tamanho={16} />
      {texto}
    </span>
  );
}

const vencimento = (c: CobrancaNaGestao) =>
  c.situacao === 'atrasada'
    ? `Venceu ${formatarData(c.vencimento)}`
    : c.situacao === 'recebendo'
      ? `até ${formatarData(c.vencimento)}`
      : formatarData(c.vencimento);

/** /dashboard/finance: conta de recebimento, números do mês, histórico, formas e cobranças. */
export function FinanceiroTela() {
  const financeiro = useFinanceiro();
  const reenviar = useReenviarPix();
  const { mostrar } = useToast();
  const f = financeiro.data;

  const enviar = (contaIds: string[] | null) =>
    reenviar.mutate(contaIds, {
      onSuccess: (n) =>
        mostrar({
          texto: n
            ? `Pix reenviado para ${n} ${n === 1 ? 'aluno' : 'alunos'}.`
            : 'Ninguém em atraso.',
          tom: 'sucesso',
        }),
      onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
    });

  return (
    <CascaDaGestao secao="financeiro">
      <CabecalhoDaGestao
        sobre={f ? formatarMesAno(f.ate) : 'Financeiro'}
        titulo="Financeiro"
        acoes={
          f ? (
            <>
              <Button
                variante="secundario"
                tamanho="pequeno"
                className="hidden lg:inline-flex"
                onClick={() =>
                  baixarCsv(`cobrancas-${f.mes.slice(0, 7)}.csv`, [
                    ['Nome', 'Referente a', 'Forma', 'Vencimento', 'Valor (R$)', 'Situação'],
                    ...f.cobrancas.map((c) => [
                      c.nome,
                      c.referente,
                      c.forma,
                      formatarData(c.vencimento),
                      (c.centavos / 100).toFixed(2).replace('.', ','),
                      c.situacao,
                    ]),
                  ])
                }
              >
                Exportar para o contador
              </Button>
              {f.atraso.alunos ? (
                <Button
                  tamanho="pequeno"
                  carregando={reenviar.isPending}
                  onClick={() => enviar(null)}
                >
                  REENVIAR PIX ATRASADOS
                </Button>
              ) : null}
            </>
          ) : null
        }
      />
      {financeiro.isPending ? (
        <Carregando rotulo="Carregando o financeiro" className="gap-3">
          <Skeleton className="h-20" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </Carregando>
      ) : financeiro.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o financeiro"
          erro={financeiro.error}
          refazer={() => void financeiro.refetch()}
        />
      ) : f ? (
        <Conteudo f={f} enviar={enviar} enviando={reenviar.isPending} />
      ) : null}
    </CascaDaGestao>
  );
}

function Conteudo({
  f,
  enviar,
  enviando,
}: {
  f: ResumoFinanceiro;
  enviar: (contaIds: string[] | null) => void;
  enviando: boolean;
}) {
  const [{ filtro, aluno }, setFiltros] = useQueryStates(
    {
      filtro: literalNaUrl(FILTROS).withDefault('todas'),
      aluno: parseAsString,
    },
    { urlKeys: { filtro: 'filter', aluno: 'student' } },
  );
  const pct = f.previstoCentavos ? Math.round((f.recebidoCentavos / f.previstoCentavos) * 100) : 0;
  const fim = `${ultimoDiaDoMes(f.mes)}T12:00:00-03:00`;
  const daPessoa = aluno ? f.cobrancas.filter((c) => c.contaId === aluno) : null;
  const lista = daPessoa ?? f.cobrancas.filter(NA_ABA[filtro]);
  const maior = Math.max(1, ...f.meses.map((m) => m.centavos));

  return (
    <>
      <section
        aria-label="Conta de recebimento"
        className="flex flex-wrap items-center gap-3 rounded-card border border-solid border-border bg-surface p-4"
      >
        <span className="flex size-10 items-center justify-center rounded-ctl bg-surface-raised text-text">
          <Carteira tamanho={22} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <strong className="text-[16px]">Mercado Pago</strong>
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[13px] font-semibold',
                f.conta.conectada ? 'text-success' : 'text-danger',
              )}
            >
              {f.conta.conectada ? <CheckCirculo tamanho={14} /> : <Alerta tamanho={14} />}
              {f.conta.conectada ? 'Conectado' : 'Desconectado'}
            </span>
          </span>
          <span className="text-[14px] leading-[1.35] text-text-muted">
            {f.conta.titular} · conta final {f.conta.final}. Cartão recorrente, cartão à vista ou
            parcelado e Pix caem direto aqui.
          </span>
        </span>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador
          className="col-span-2 lg:col-span-1"
          rotulo={`Recebido em ${formatarMesAno(f.ate).split(' ')[0]!.toLowerCase()}`}
          valor={reais(f.recebidoCentavos)}
          barra={pct}
          apoio={`${pct}% dos ${reais(f.previstoCentavos)} previstos`}
        />
        <Indicador
          rotulo={`A receber até ${formatarData(fim)}`}
          valor={reais(f.aReceberCentavos)}
          apoio={`${f.cobrancasAgendadas} ${f.cobrancasAgendadas === 1 ? 'cobrança agendada' : 'cobranças agendadas'}`}
        />
        <Indicador
          rotulo="Em atraso"
          valor={reais(f.atraso.centavos)}
          apoio={
            f.atraso.alunos
              ? `${f.atraso.alunos} ${f.atraso.alunos === 1 ? 'aluno' : 'alunos'}${f.atraso.bloqueados ? ` · ${f.atraso.bloqueados} ${f.atraso.bloqueados === 1 ? 'bloqueado' : 'bloqueados'}` : ''}`
              : 'ninguém em atraso'
          }
          tomDoApoio={f.atraso.alunos ? 'perigo' : 'sucesso'}
        />
        <Indicador
          className="col-span-2 lg:col-span-1"
          rotulo="Taxas do mês"
          valor={reais(f.taxasCentavos)}
          apoio={`${f.recebidoCentavos ? ((f.taxasCentavos / f.recebidoCentavos) * 100).toFixed(1).replace('.', ',') : '0'}% do recebido`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Bloco rotulo="Recebido por mês">
          <TituloDeSecao>Recebido por mês</TituloDeSecao>
          <ol className="m-0 flex h-52 list-none items-end gap-3 p-0">
            {f.meses.map((m) => (
              <li
                key={m.mes}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[13px] font-semibold tabular-nums">
                  {(m.centavos / 100000).toFixed(1).replace('.', ',')}
                </span>
                <span
                  title={`${formatarMesAno(`${m.mes}T12:00:00-03:00`)}: ${formatarReais(m.centavos)}${m.parcial ? ' (parcial)' : ''}`}
                  className={cn(
                    'block w-full max-w-14 rounded-t-ctl transition-[height] duration-500 ease-out motion-reduce:transition-none',
                    m.parcial ? 'border-2 border-dashed border-accent bg-accent-soft' : 'bg-accent',
                  )}
                  style={{ height: `${Math.max(4, (m.centavos / maior) * 150)}px` }}
                />
                <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
                  {formatarMesAno(`${m.mes}T12:00:00-03:00`).slice(0, 3)}
                </span>
              </li>
            ))}
          </ol>
          <span className="text-[13px] text-text-muted">
            Mês atual parcial, até {formatarData(f.ate)}. Valores em mil reais.
          </span>
        </Bloco>
        <Bloco rotulo="Formas de pagamento">
          <TituloDeSecao>Como os alunos pagam</TituloDeSecao>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {f.formas.map((x) => (
              <li key={x.rotulo} className="flex flex-col gap-1">
                <span className="flex justify-between text-[14px]">
                  <span>{x.rotulo}</span>
                  <span className="font-semibold tabular-nums">{x.pct}%</span>
                </span>
                <span className="block h-2 bg-border">
                  <span className="block h-full bg-text-muted" style={{ width: `${x.pct}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>

      <Bloco rotulo="Cobranças" className="p-0 lg:p-0">
        <div className="flex flex-col gap-3 p-4 pb-0 lg:flex-row lg:items-center lg:justify-between">
          <TituloDeSecao>Cobranças</TituloDeSecao>
          {daPessoa ? null : (
            <Segmented
              rotulo="Filtrar cobranças"
              valor={filtro}
              aoMudar={(v) => void setFiltros({ filtro: v === 'todas' ? null : v })}
              opcoes={ROTULO_DO_FILTRO.map(([valor, rotulo]) => ({ valor, rotulo }))}
            />
          )}
        </div>
        {daPessoa ? (
          <div className="px-4">
            <Banner
              tom="info"
              acao={
                <Button
                  variante="secundario"
                  tamanho="pequeno"
                  onClick={() => void setFiltros({ aluno: null })}
                >
                  Ver todas
                </Button>
              }
            >
              Mostrando as cobranças de {daPessoa[0]?.nome ?? 'um aluno'}.
            </Banner>
          </div>
        ) : null}
        {!lista.length ? (
          <EmptyState
            objeto="anilha"
            tamanho="bloco"
            titulo="Nenhuma cobrança aqui"
            texto="Mude o filtro para ver as outras cobranças do mês."
            acao={
              <Button
                variante="secundario"
                onClick={() => void setFiltros({ filtro: null, aluno: null })}
              >
                Ver todas
              </Button>
            }
          />
        ) : (
          <ul className="m-0 flex list-none flex-col p-0">
            {lista.map((c) => (
              <li
                key={c.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-solid border-border px-4 py-3 first:border-t-0 lg:grid-cols-[1.4fr_1.2fr_1.2fr_.8fr_.8fr_1fr_136px]"
              >
                <span className="truncate text-[15px] font-semibold">{c.nome}</span>
                <span className="text-right text-[15px] font-semibold tabular-nums lg:order-5 lg:text-left">
                  {formatarReais(c.centavos)}
                </span>
                <span className="truncate text-[14px] text-text-muted lg:order-2">
                  {c.referente}
                </span>
                <span className="text-right lg:order-6 lg:text-left">
                  <Situacao c={c} />
                </span>
                <span className="truncate text-[13px] text-text-muted lg:order-3 lg:text-[14px]">
                  {c.forma}
                </span>
                <span className="text-right text-[13px] text-text-muted tabular-nums lg:order-4 lg:text-left lg:text-[14px]">
                  {vencimento(c)}
                </span>
                <span className="col-span-2 lg:order-7 lg:col-span-1">
                  {c.situacao === 'atrasada' && c.contaId ? (
                    <Button
                      variante="secundario"
                      tamanho="pequeno"
                      bloco
                      className="lg:w-auto"
                      disabled={enviando}
                      onClick={() => enviar([c.contaId!])}
                    >
                      Reenviar Pix
                    </Button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Bloco>
    </>
  );
}
