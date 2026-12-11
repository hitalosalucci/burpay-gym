'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { FaturaDaPlataforma, SituacaoDaFatura } from '@burpay/contracts';
import { ETAPAS_DO_ATRASO, etapaDoAtraso } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Skeleton,
  StatusChip,
  cn,
  useToast,
  type TomDeSituacao,
} from '@burpay/ui';
import { formatarData, formatarHaQuanto, formatarMesPorExtenso } from '@burpay/ui/formatos';
import { Alerta, CheckCirculo, Info, Relogio } from '@burpay/ui/icones';
import { useCobrancaDaPlataforma, useCobrarFatura } from '@/data/plataforma/plataforma.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { baixarCsv, Indicador } from '../gestao/apresentacao';
import { Bloco, CabecalhoDaGestao, TituloDeSecao } from '../gestao/casca';
import { milhar, rotuloDaFaixa } from './apresentacao';
import { CascaDaPlataforma } from './casca';

const FILTROS = ['todas', 'atrasada', 'aberta', 'paga'] as const;
const ROTULO_DO_FILTRO = {
  todas: 'Todas',
  atrasada: 'Atrasadas',
  aberta: 'Em aberto',
  paga: 'Pagas',
};

const dataIso = (d: string) => formatarData(`${d}T12:00:00-03:00`);

function Situacao({ f }: { f: FaturaDaPlataforma }) {
  const s: Record<SituacaoDaFatura, { tom: TomDeSituacao; texto: string; icone: React.ReactNode }> =
    {
      paga: { tom: 'sucesso', texto: 'Paga', icone: <CheckCirculo tamanho={14} /> },
      aberta: { tom: 'neutro', texto: 'Em aberto', icone: <Relogio tamanho={14} /> },
      atrasada: {
        tom: 'perigo',
        texto: `Atrasada · ${f.diasDeAtraso} ${f.diasDeAtraso === 1 ? 'dia' : 'dias'}`,
        icone: <Alerta tamanho={14} />,
      },
      teste: { tom: 'info', texto: 'Em teste', icone: <Info tamanho={14} /> },
    };
  const x = s[f.situacao];
  return (
    <StatusChip tom={x.tom} icone={x.icone}>
      {x.texto}
    </StatusChip>
  );
}

const valor = (f: FaturaDaPlataforma) =>
  f.situacao === 'teste'
    ? '—'
    : f.valorCentavos === null
      ? '[VALOR]'
      : `R$ ${(f.valorCentavos / 100).toFixed(2)}`;

/** /admin/billing: faturas das academias com a Burpay e o que acontece no atraso. */
export function CobrancaDaPlataformaTela() {
  const consulta = useCobrancaDaPlataforma();
  const cobrar = useCobrarFatura();
  const { mostrar } = useToast();
  const agora = useAgora();
  const [filtro, setFiltro] = useQueryState('filter', literalNaUrl(FILTROS).withDefault('todas'));
  const faturas = consulta.data?.faturas ?? [];
  const lista = faturas.filter((f) => filtro === 'todas' || f.situacao === filtro);
  const pagantes = faturas.filter((f) => f.situacao !== 'teste');
  const pagas = pagantes.filter((f) => f.situacao === 'paga').length;
  const atrasadas = faturas.filter((f) => f.situacao === 'atrasada');
  const emTeste = faturas.filter((f) => f.situacao === 'teste');

  return (
    <CascaDaPlataforma secao="cobranca">
      <CabecalhoDaGestao
        sobre={formatarMesPorExtenso(agora)}
        titulo="Cobrança SaaS"
        acoes={
          <Button
            variante="secundario"
            tamanho="pequeno"
            disabled={!faturas.length}
            onClick={() =>
              baixarCsv('faturas-burpay.csv', [
                ['Academia', 'Faixa', 'Alunos', 'Vencimento', 'Valor', 'Situação'],
                ...faturas.map((f) => [
                  f.academia,
                  rotuloDaFaixa(f.faixa),
                  String(f.alunos),
                  dataIso(f.vencimento),
                  valor(f),
                  f.situacao,
                ]),
              ])
            }
          >
            Exportar
          </Button>
        }
      />
      <Banner tom="info">
        Preços das faixas e meio de cobrança ainda em definição. Os valores entre colchetes entram
        quando a tabela for aprovada.
      </Banner>
      {consulta.isPending ? (
        <Carregando rotulo="Carregando as faturas" className="gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-80" />
        </Carregando>
      ) : consulta.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir as faturas"
          erro={consulta.error}
          refazer={() => void consulta.refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Indicador
              rotulo="Receita recorrente"
              valor="[MRR]"
              apoio={`${pagantes.length} academias pagantes`}
            />
            <Indicador
              rotulo="Faturas do mês"
              valor={`${pagas} de ${pagantes.length}`}
              apoio={`${pagantes.length - pagas} em aberto`}
              barra={pagantes.length ? (pagas / pagantes.length) * 100 : 0}
            />
            <Indicador
              rotulo="Em atraso"
              valor={atrasadas.length}
              apoio={
                atrasadas.map((f) => `${f.academia} · ${f.diasDeAtraso} dias`).join(', ') ||
                'Nenhuma'
              }
              tomDoApoio={atrasadas.length ? 'perigo' : 'sucesso'}
            />
            <Indicador
              rotulo="Em teste"
              valor={emTeste.length}
              apoio={
                emTeste.length
                  ? `acaba em ${emTeste.map((f) => dataIso(f.vencimento)).join(' e ')}`
                  : undefined
              }
            />
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
            <Bloco rotulo="Faturas">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TituloDeSecao>Faturas das academias</TituloDeSecao>
                <div
                  role="group"
                  aria-label="Filtrar faturas"
                  className="flex gap-1.5 overflow-x-auto"
                >
                  {FILTROS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={filtro === f}
                      onClick={() => void setFiltro(f === 'todas' ? null : f)}
                      className={cn(
                        'h-11 shrink-0 rounded-ctl border border-solid px-3 text-[14px] font-semibold whitespace-nowrap',
                        filtro === f
                          ? 'border-text bg-text text-bg'
                          : 'border-border-strong text-text-muted',
                      )}
                    >
                      {ROTULO_DO_FILTRO[f]}
                    </button>
                  ))}
                </div>
              </div>
              {cobrar.isError ? (
                <Banner tom="perigo" anunciar>
                  {textoDoErro(cobrar.error)}
                </Banner>
              ) : null}
              {!lista.length ? (
                <EmptyState
                  objeto="anilha"
                  titulo="Nenhuma fatura aqui"
                  texto="Nenhuma fatura nesta situação este mês."
                  acao={
                    <Button variante="secundario" onClick={() => void setFiltro(null)}>
                      Ver todas
                    </Button>
                  }
                />
              ) : (
                <ul className="m-0 flex list-none flex-col p-0">
                  {lista.map((f) => (
                    <li
                      key={f.id}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-t border-solid border-border py-3 first:border-t-0 md:grid-cols-[minmax(0,1fr)_92px_76px_minmax(0,150px)_96px]"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-[15px] font-semibold">{f.academia}</span>
                        <span className="text-[13px] text-text-muted">
                          {rotuloDaFaixa(f.faixa)} · {milhar(f.alunos)} alunos
                          <span className="md:hidden"> · vence {dataIso(f.vencimento)}</span>
                        </span>
                      </span>
                      <span className="hidden text-[14px] text-text-muted md:block">
                        {f.situacao === 'teste'
                          ? `até ${dataIso(f.vencimento)}`
                          : dataIso(f.vencimento)}
                      </span>
                      <span className="hidden text-[14px] font-semibold md:block">{valor(f)}</span>
                      <span className="col-start-1 md:col-start-auto">
                        <Situacao f={f} />
                      </span>
                      <span className="col-start-2 row-span-2 row-start-1 flex flex-col items-end gap-0.5 md:col-start-auto md:row-span-1 md:row-start-auto">
                        {f.situacao === 'atrasada' || f.situacao === 'aberta' ? (
                          <>
                            <Button
                              tamanho="pequeno"
                              variante={f.situacao === 'atrasada' ? 'primario' : 'secundario'}
                              carregando={cobrar.isPending && cobrar.variables === f.id}
                              onClick={() =>
                                cobrar.mutate(f.id, {
                                  onSuccess: () =>
                                    mostrar({
                                      texto: `Cobrança reenviada para ${f.academia}.`,
                                      tom: 'sucesso',
                                    }),
                                })
                              }
                            >
                              Cobrar
                            </Button>
                            {f.cobradaEm ? (
                              <span className="text-[12px] text-text-muted">
                                cobrada {formatarHaQuanto(f.cobradaEm, agora)}
                              </span>
                            ) : null}
                          </>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Bloco>
            <Bloco rotulo="O que acontece com atraso">
              <TituloDeSecao>Atraso da academia</TituloDeSecao>
              <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {ETAPAS_DO_ATRASO.map((e) => {
                  const ativas = atrasadas.filter(
                    (f) => etapaDoAtraso(f.diasDeAtraso)?.id === e.id,
                  );
                  return (
                    <li key={e.id} className="flex gap-3">
                      <span
                        className={cn(
                          'w-12 shrink-0 font-display text-[20px] leading-none font-extrabold',
                          e.dias >= 15 ? 'text-danger' : e.dias >= 7 ? 'text-warning' : 'text-text',
                        )}
                      >
                        D+{e.dias}
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[14px] leading-[1.4]">{e.texto}</span>
                        {ativas.length ? (
                          <span className="text-[12px] font-semibold text-danger">
                            Agora: {ativas.map((f) => f.academia).join(', ')}
                          </span>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="m-0 text-[13px] leading-[1.45] text-text-muted">
                Alunos nunca perdem o check-in por atraso da academia com a Burpay.
              </p>
            </Bloco>
          </div>
        </>
      )}
    </CascaDaPlataforma>
  );
}
