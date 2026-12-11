'use client';

import { useState } from 'react';
import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { AcademiaNaPlataforma, ModoEndereco } from '@burpay/contracts';
import { alertaDaAcademia } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  SearchField,
  Sheet,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarMesPorExtenso } from '@burpay/ui/formatos';
import { Mais } from '@burpay/ui/icones';
import {
  useAcademiasDaPlataforma,
  useMudarEndereco,
  useMudarSituacao,
} from '@/data/plataforma/plataforma.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { urlDaAcademia } from '@/lib/endereco/endereco';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Indicador } from '../gestao/apresentacao';
import { Bloco, CabecalhoDaGestao, TituloDeSecao } from '../gestao/casca';
import {
  ROTULO_DO_MP,
  ROTULO_DO_TIPO,
  SiglaDaAcademia,
  SituacaoDaAcademia,
  Tendencia,
  milhar,
  rotuloDaFaixa,
} from './apresentacao';
import { CascaDaPlataforma, LinkDaPlataforma } from './casca';

const FILTROS = ['todas', 'ativas', 'implantacao', 'atencao'] as const;
type Filtro = (typeof FILTROS)[number];
const ROTULO_DO_FILTRO: Record<Filtro, string> = {
  todas: 'Todas',
  ativas: 'Ativas',
  implantacao: 'Implantação',
  atencao: 'Pedem atenção',
};

const passa = (a: AcademiaNaPlataforma, f: Filtro) =>
  f === 'todas' ||
  (f === 'ativas' && a.situacao === 'ativa') ||
  (f === 'implantacao' && (a.situacao === 'implantacao' || a.situacao === 'teste')) ||
  (f === 'atencao' && alertaDaAcademia(a) !== null);

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** /admin: academias da plataforma, números da operação e o detalhe de cada uma. */
export function AcademiasDaPlataformaTela() {
  const consulta = useAcademiasDaPlataforma();
  const [{ busca, filtro, academia }, setUrl] = useQueryStates(
    {
      busca: parseAsString.withDefault(''),
      filtro: literalNaUrl(FILTROS).withDefault('todas'),
      academia: parseAsString,
    },
    { urlKeys: { busca: 'search', filtro: 'filter', academia: 'gym' } },
  );
  const agoraMes = formatarMesPorExtenso(useAgora()).split(' ')[0]!.toLowerCase();
  const todas = consulta.data?.academias ?? [];
  const termo = semAcento(busca.trim());
  const lista = todas
    .filter((a) => passa(a, filtro))
    .filter((a) => !termo || semAcento(`${a.nome} ${a.cidade} ${a.codigo}`).includes(termo));
  const r = consulta.data?.resumo;
  const sel = todas.find((a) => a.id === academia) ?? null;

  return (
    <CascaDaPlataforma secao="academias">
      <CabecalhoDaGestao
        sobre="Burpay Gym · Plataforma"
        titulo="Academias"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            render={<LinkDaPlataforma para="/gyms/new" />}
          >
            NOVA ACADEMIA
          </Button>
        }
      />
      {consulta.isPending ? (
        <Carregando rotulo="Carregando as academias" className="gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </Carregando>
      ) : consulta.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir as academias"
          erro={consulta.error}
          refazer={() => void consulta.refetch()}
        />
      ) : r ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Indicador
              rotulo="Academias ativas"
              valor={r.ativas}
              apoio={`+${r.novasNoMes} em ${agoraMes} · ${r.emImplantacao} em implantação`}
            />
            <Indicador
              rotulo="Alunos na plataforma"
              valor={milhar(r.alunos)}
              apoio="ativos com plano"
            />
            <Indicador
              rotulo="Check-ins na semana"
              valor={milhar(r.checkinsNaSemana)}
              apoio={
                r.alunos
                  ? `média de ${(r.checkinsNaSemana / r.alunos).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} por aluno`
                  : undefined
              }
            />
            <Indicador
              rotulo="Mercado Pago conectado"
              valor={`${r.mercadoPagoConectado} de ${todas.filter((a) => a.situacao !== 'cancelada').length}`}
              apoio={`${r.soBaixaManual} ${r.soBaixaManual === 1 ? 'recebe' : 'recebem'} só por baixa manual`}
              tomDoApoio={r.soBaixaManual ? 'atencao' : undefined}
            />
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <SearchField
              rotulo="Buscar academia"
              placeholder="Nome, cidade ou código"
              value={busca}
              onValueChange={(v) => void setUrl({ busca: v || null })}
              className="lg:max-w-[360px] lg:flex-1"
            />
            <div
              role="group"
              aria-label="Situação"
              className="-mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0"
            >
              {FILTROS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filtro === f}
                  onClick={() => void setUrl({ filtro: f === 'todas' ? null : f })}
                  className={cn(
                    'h-11 shrink-0 rounded-ctl border border-solid px-3.5 text-[14px] font-semibold whitespace-nowrap',
                    filtro === f
                      ? 'border-text bg-text text-bg'
                      : 'border-border-strong text-text-muted hover:text-text',
                  )}
                >
                  {ROTULO_DO_FILTRO[f]}
                </button>
              ))}
            </div>
          </div>
          {!lista.length ? (
            <EmptyState
              objeto="cone"
              titulo="Nenhuma academia aqui"
              texto={
                busca
                  ? `Nada com “${busca}”. Confira o nome ou limpe o filtro.`
                  : 'Nenhuma academia nesta situação.'
              }
              acao={
                <Button
                  variante="secundario"
                  onClick={() => void setUrl({ busca: null, filtro: null })}
                >
                  Limpar busca e filtro
                </Button>
              }
            />
          ) : (
            <>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 lg:hidden">
                {lista.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => void setUrl({ academia: a.id })}
                      className="flex w-full flex-col gap-2.5 rounded-card border border-solid border-border bg-surface p-3.5 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <SiglaDaAcademia a={a} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[16px] font-semibold">{a.nome}</span>
                          <span className="truncate text-[13px] text-text-muted">
                            {a.cidade} · {ROTULO_DO_TIPO[a.tipo]} · {rotuloDaFaixa(a.faixa)}
                          </span>
                        </span>
                        <Tendencia semanas={a.checkinsPorSemana} />
                      </span>
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <SituacaoDaAcademia a={a} />
                        <span className="text-[13px] text-text-muted tabular-nums">
                          {milhar(a.alunos)} alunos · MP {ROTULO_DO_MP[a.mercadoPago].toLowerCase()}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto rounded-card border border-solid border-border bg-surface lg:block">
                <table className="w-full border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="text-[12px] tracking-[1px] text-text-muted uppercase">
                      {[
                        'Academia',
                        'Tipo',
                        'Faixa',
                        'Alunos',
                        'Check-ins · 8 semanas',
                        'Mercado Pago',
                        'Situação',
                        '',
                      ].map((h, i) => (
                        <th
                          key={i}
                          scope="col"
                          className={cn('px-4 py-3 font-semibold', i === 3 && 'text-right')}
                        >
                          {h || <span className="sr-only">Ação</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((a) => (
                      <tr key={a.id} className="border-t border-solid border-border">
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-3">
                            <SiglaDaAcademia a={a} />
                            <span className="flex min-w-0 flex-col">
                              <span className="font-semibold">{a.nome}</span>
                              <span className="text-[13px] text-text-muted">{a.cidade}</span>
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-muted">{ROTULO_DO_TIPO[a.tipo]}</td>
                        <td className="px-4 py-3 text-text-muted">{rotuloDaFaixa(a.faixa)}</td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                          {milhar(a.alunos)}
                        </td>
                        <td className="px-4 py-3">
                          <Tendencia semanas={a.checkinsPorSemana} />
                        </td>
                        <td
                          className={cn(
                            'px-4 py-3',
                            a.mercadoPago === 'conectado' ? 'text-text' : 'text-warning',
                          )}
                        >
                          {ROTULO_DO_MP[a.mercadoPago]}
                        </td>
                        <td className="px-4 py-3">
                          <SituacaoDaAcademia a={a} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variante="secundario"
                            tamanho="pequeno"
                            aria-label={`Abrir ${a.nome}`}
                            onClick={() => void setUrl({ academia: a.id })}
                          >
                            Abrir
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      ) : null}
      <DetalheDaAcademia a={sel} aoFechar={() => void setUrl({ academia: null })} />
    </CascaDaPlataforma>
  );
}

function DetalheDaAcademia({
  a,
  aoFechar,
}: {
  a: AcademiaNaPlataforma | null;
  aoFechar: () => void;
}) {
  const situacao = useMudarSituacao();
  const endereco = useMudarEndereco();
  const { mostrar } = useToast();
  const [trocarPara, setTrocarPara] = useState<ModoEndereco | null>(null);
  const [suspender, setSuspender] = useState(false);
  const fechar = () => {
    setTrocarPara(null);
    setSuspender(false);
    situacao.reset();
    endereco.reset();
    aoFechar();
  };
  const url = a ? urlDaAcademia({ slug: a.slug, modo: trocarPara ?? a.modo }, '/') : '';
  const outro: ModoEndereco = a?.modo === 'subdominio' ? 'caminho' : 'subdominio';
  const erro = situacao.error ?? endereco.error;

  return (
    <Sheet
      aberta={!!a}
      aoMudar={(v) => (v ? null : fechar())}
      titulo={a?.nome.toUpperCase() ?? ''}
      descricao={
        a ? `${a.cidade} · ${ROTULO_DO_TIPO[a.tipo]} · ${rotuloDaFaixa(a.faixa)}` : undefined
      }
    >
      {a ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <SiglaDaAcademia a={a} tamanho="medio" />
            <SituacaoDaAcademia a={a} />
          </div>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
            {[
              ['Dono', `${a.dono.nome} · ${a.dono.email}`],
              ['Alunos', milhar(a.alunos)],
              ['Mercado Pago', ROTULO_DO_MP[a.mercadoPago]],
              ['Código do box', a.codigo],
              ['Desde', formatarData(a.criadaEm)],
              ...(a.testeAte ? [['Teste até', formatarData(`${a.testeAte}T12:00:00-03:00`)]] : []),
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-text-muted">{k}</dt>
                <dd className="m-0 text-right font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <Bloco rotulo="Endereço">
            <TituloDeSecao>Endereço</TituloDeSecao>
            <span className="text-[15px] font-semibold break-all">
              {url.replace(/^https?:\/\//, '')}
            </span>
            <span className="text-[13px] text-text-muted">
              {(trocarPara ?? a.modo) === 'subdominio'
                ? 'Subdomínio próprio'
                : 'Caminho no domínio da Burpay'}
            </span>
            {a.noApp ? (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex h-11 items-center justify-center rounded-ctl border border-solid border-border-strong px-4 text-[15px] font-semibold text-text no-underline hover:bg-surface-raised"
              >
                Abrir o app da academia
              </a>
            ) : trocarPara ? (
              <>
                <Banner tom="atencao" anunciar>
                  Quem instalou o app vai precisar instalar de novo pelo endereço novo. Avise o dono
                  antes.
                </Banner>
                <div className="flex gap-2">
                  <Button variante="secundario" onClick={() => setTrocarPara(null)}>
                    Voltar
                  </Button>
                  <Button
                    className="flex-1"
                    carregando={endereco.isPending}
                    onClick={() =>
                      endereco.mutate(
                        { academiaId: a.id, modo: trocarPara },
                        {
                          onSuccess: () => {
                            setTrocarPara(null);
                            mostrar({ texto: 'Endereço trocado.', tom: 'sucesso' });
                          },
                        },
                      )
                    }
                  >
                    TROCAR ENDEREÇO
                  </Button>
                </div>
              </>
            ) : (
              <Button variante="secundario" tamanho="pequeno" onClick={() => setTrocarPara(outro)}>
                {outro === 'caminho'
                  ? 'Usar caminho no domínio da Burpay'
                  : 'Usar subdomínio próprio'}
              </Button>
            )}
          </Bloco>
          {erro ? (
            <Banner tom="perigo" anunciar>
              {textoDoErro(erro)}
            </Banner>
          ) : null}
          {a.situacao === 'suspensa' ? (
            <Button
              carregando={situacao.isPending}
              onClick={() =>
                situacao.mutate(
                  { academiaId: a.id, situacao: 'ativa' },
                  { onSuccess: () => mostrar({ texto: `${a.nome} reativada.`, tom: 'sucesso' }) },
                )
              }
            >
              REATIVAR ACADEMIA
            </Button>
          ) : a.situacao === 'ativa' ? (
            suspender ? (
              <div className="flex flex-col gap-2">
                <Banner tom="perigo">
                  A equipe da {a.nome} fica só com leitura no painel. Os alunos seguem fazendo
                  check-in.
                </Banner>
                <div className="flex gap-2">
                  <Button variante="secundario" onClick={() => setSuspender(false)}>
                    Voltar
                  </Button>
                  <Button
                    className="flex-1"
                    variante="perigo"
                    carregando={situacao.isPending}
                    onClick={() =>
                      situacao.mutate(
                        { academiaId: a.id, situacao: 'suspensa' },
                        {
                          onSuccess: () => {
                            setSuspender(false);
                            mostrar({ texto: `${a.nome} suspensa.`, tom: 'sucesso' });
                          },
                        },
                      )
                    }
                  >
                    SUSPENDER
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variante="fantasma"
                className="text-danger"
                onClick={() => setSuspender(true)}
              >
                Suspender academia
              </Button>
            )
          ) : null}
        </div>
      ) : null}
    </Sheet>
  );
}
