'use client';

import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import type { EdicaoDePlano, PlanoNaGestao } from '@burpay/contracts';
import { DESCONTO_PADRAO, edicaoDoPlano, precosDoPlano } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  Skeleton,
  Stepper,
  Toggle,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarPreco, formatarReais } from '@burpay/ui/formatos';
import { Mais } from '@burpay/ui/icones';
import { usePlanosDaGestao, useSalvarPlano } from '@/data/gestao/gestao.hooks';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { ROTULO_DO_PERIODO } from '../plano/apresentacao';
import { lerReais, reaisNoCampo } from './apresentacao';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const NOVO: EdicaoDePlano = {
  id: null,
  nome: '',
  descricao: '',
  mensalCentavos: 0,
  aulasPorSemana: 3,
  periodos: (['mensal', 'trimestral', 'semestral', 'anual'] as const).map((periodo) => ({
    periodo,
    ativo: periodo === 'mensal',
    descontoPct: DESCONTO_PADRAO[periodo],
  })),
  vendaNoApp: true,
};

const limiteDe = (p: PlanoNaGestao) =>
  p.limite.tipo === 'livre' ? 'Livre' : `${p.limite.aulas}x por semana`;

/** /dashboard/plans: planos da vitrine, assinantes, preços por período e o que o aluno vê. */
export function PlanosDaGestaoTela() {
  const planos = usePlanosDaGestao();
  const [plano, setPlano] = useQueryState('plan', parseAsString);
  const lista = planos.data ?? [];
  const sel = plano === 'novo' ? null : (lista.find((p) => p.id === plano) ?? lista[0] ?? null);
  const assinaturas = lista.reduce((t, p) => t + p.assinantes, 0);

  return (
    <CascaDaGestao secao="planos">
      <CabecalhoDaGestao
        sobre={`${lista.length} ${lista.length === 1 ? 'plano' : 'planos'} · ${assinaturas} assinaturas ativas`}
        titulo="Planos"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            onClick={() => void setPlano('novo')}
          >
            NOVO PLANO
          </Button>
        }
      />
      {planos.isPending ? (
        <Carregando rotulo="Carregando os planos" className="lg:grid lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </Carregando>
      ) : planos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os planos"
          erro={planos.error}
          refazer={() => void planos.refetch()}
        />
      ) : !lista.length && plano !== 'novo' ? (
        <EmptyState
          objeto="anilha"
          titulo="Nenhum plano ainda"
          texto="Crie o primeiro plano para os alunos assinarem pelo app."
          acao={<Button onClick={() => void setPlano('novo')}>CRIAR PLANO</Button>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
          <div role="radiogroup" aria-label="Planos" className="flex flex-col gap-2">
            {lista.map((p) => {
              const ativo = p.id === sel?.id;
              const mensal = p.precos.find((x) => x.periodo === 'mensal') ?? p.precos[0]!;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => void setPlano(p.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-card border bg-surface p-4 text-left transition-colors',
                    ativo
                      ? 'border-2 border-solid border-accent bg-accent-soft'
                      : 'border-solid border-border hover:bg-surface-raised',
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-display text-[22px] leading-none font-extrabold uppercase">
                      {p.nome}
                    </span>
                    <span className="truncate text-[14px] text-text-muted">
                      {limiteDe(p)} · {p.assinantes} {p.assinantes === 1 ? 'aluno' : 'alunos'}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-0.5">
                    <span className="text-[17px] font-semibold tabular-nums">
                      {formatarPreco(mensal.mensalCentavos)}/mês
                    </span>
                    <span
                      className={cn(
                        'text-[12px] font-semibold',
                        p.vendaNoApp ? 'text-success' : 'text-text-muted',
                      )}
                    >
                      {p.vendaNoApp ? 'Na vitrine' : 'Só pela equipe'}
                    </span>
                  </span>
                </button>
              );
            })}
            {plano === 'novo' ? (
              <span className="rounded-card border-2 border-dashed border-accent bg-accent-soft p-4 font-display text-[22px] font-extrabold uppercase">
                Plano novo
              </span>
            ) : null}
          </div>
          <EditorDePlano key={sel?.id ?? 'novo'} plano={sel} aoSalvar={(id) => void setPlano(id)} />
        </div>
      )}
    </CascaDaGestao>
  );
}

function EditorDePlano({
  plano,
  aoSalvar,
}: {
  plano: PlanoNaGestao | null;
  aoSalvar: (id: string) => void;
}) {
  const [e, setE] = useState<EdicaoDePlano>(() => (plano ? edicaoDoPlano(plano) : NOVO));
  const [preco, setPreco] = useState(() =>
    plano ? reaisNoCampo(edicaoDoPlano(plano).mensalCentavos) : '',
  );
  const [tentou, setTentou] = useState(false);
  const salvar = useSalvarPlano();
  const { mostrar } = useToast();
  const precos = precosDoPlano(e);
  const erros = {
    nome: e.nome.trim().length < 2 ? 'Dê um nome ao plano.' : undefined,
    preco: e.mensalCentavos < 100 ? 'Informe a mensalidade.' : undefined,
    periodos: e.periodos.some((p) => p.ativo) ? undefined : 'Ofereça pelo menos um período.',
  };
  const valido = !Object.values(erros).some(Boolean);
  const mudar = (parcial: Partial<EdicaoDePlano>) => setE((a) => ({ ...a, ...parcial }));

  const enviar = (vendaNoApp = e.vendaNoApp) => {
    setTentou(true);
    if (!valido) return;
    salvar.mutate(
      { ...e, nome: e.nome.trim(), vendaNoApp },
      {
        onSuccess: (p) => {
          mostrar({
            texto: plano
              ? `Plano ${p.nome} salvo. A vitrine já mostra os preços novos.`
              : `Plano ${p.nome} criado.`,
            tom: 'sucesso',
          });
          setE((a) => ({ ...a, id: p.id, vendaNoApp }));
          aoSalvar(p.id);
        },
      },
    );
  };

  return (
    <Bloco rotulo="Editar plano" className="lg:sticky lg:top-6">
      <div className="flex flex-col gap-0.5">
        <TituloDeSecao>{plano ? `Editar · ${plano.nome}` : 'Novo plano'}</TituloDeSecao>
        {plano ? (
          <span className="text-[14px] text-text-muted">
            {plano.assinantes} {plano.assinantes === 1 ? 'aluno assina' : 'alunos assinam'}. Preço
            novo vale na próxima renovação de cada um.
          </span>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
        <Field
          rotulo="Nome na vitrine"
          value={e.nome}
          maxLength={30}
          placeholder="3x por semana"
          onChange={(ev) => mudar({ nome: ev.target.value })}
          erro={tentou ? erros.nome : undefined}
        />
        <Field
          rotulo="Mensalidade base"
          inputMode="decimal"
          value={preco}
          placeholder="229,00"
          onChange={(ev) => {
            setPreco(ev.target.value);
            mudar({ mensalCentavos: lerReais(ev.target.value) ?? 0 });
          }}
          erro={tentou ? erros.preco : undefined}
        />
      </div>
      <Field
        rotulo="Descrição curta (opcional)"
        value={e.descricao}
        maxLength={80}
        onChange={(ev) => mudar({ descricao: ev.target.value })}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-[16px] font-semibold">Aulas por semana</span>
          <span className="text-[14px] text-text-muted">
            {e.aulasPorSemana === 0 ? 'Livre: sem limite' : 'A semana reabre toda segunda'}
          </span>
        </span>
        <Stepper
          compacto
          valor={e.aulasPorSemana}
          min={0}
          max={7}
          unidade="aulas"
          rotuloMenos="Menos aulas"
          rotuloMais="Mais aulas"
          aoMudar={(aulasPorSemana) => mudar({ aulasPorSemana })}
        />
      </div>
      <div className="flex flex-col gap-1">
        <TituloDeSecao>Períodos e descontos</TituloDeSecao>
        <ul className="m-0 flex list-none flex-col p-0">
          {e.periodos.map((p, i) => {
            const calc = precos.find((x) => x.periodo === p.periodo);
            return (
              <li
                key={p.periodo}
                className="flex items-center gap-3 border-t border-solid border-border py-2.5 first:border-t-0"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[15px] font-semibold">
                    {ROTULO_DO_PERIODO[p.periodo]}
                    {p.descontoPct ? (
                      <span className="text-accent-ink"> · −{p.descontoPct}%</span>
                    ) : null}
                  </span>
                  <span className="text-[13px] text-text-muted tabular-nums">
                    {p.ativo && calc && e.mensalCentavos >= 100
                      ? calc.parcelasMax > 1
                        ? `${formatarReais(calc.totalCentavos)} em até ${calc.parcelasMax}x`
                        : `${formatarReais(calc.totalCentavos)} por mês`
                      : 'Não oferecido'}
                  </span>
                </span>
                <Toggle
                  rotulo={
                    <span className="sr-only">
                      Oferecer {ROTULO_DO_PERIODO[p.periodo].toLowerCase()}
                    </span>
                  }
                  checked={p.ativo}
                  aoMudar={(ativo) =>
                    mudar({ periodos: e.periodos.map((x, j) => (j === i ? { ...x, ativo } : x)) })
                  }
                />
              </li>
            );
          })}
        </ul>
        {tentou && erros.periodos ? (
          <span className="text-[13px] text-danger">{erros.periodos}</span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1 rounded-card bg-surface-raised p-3 text-[13px] leading-[1.45] text-text-muted">
        <span>Mensal: cartão recorrente ou Pix a cada mês.</span>
        <span>Períodos: até 6x no cartão ou Pix à vista.</span>
        <span>
          Subir de plano vale na hora e cobra a diferença proporcional; descer só na renovação;
          cancelar para a recorrência, com acesso até o fim do período pago.
        </span>
      </div>
      {salvar.isError ? (
        <Banner tom="perigo" anunciar>
          {textoDoErro(salvar.error)}
        </Banner>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        {plano ? (
          <Button
            variante="secundario"
            disabled={salvar.isPending}
            onClick={() => enviar(!e.vendaNoApp)}
          >
            {e.vendaNoApp ? 'Esconder da vitrine' : 'Mostrar na vitrine'}
          </Button>
        ) : null}
        <Button className="flex-1" carregando={salvar.isPending} onClick={() => enviar()}>
          {plano ? 'SALVAR PLANO' : 'CRIAR PLANO'}
        </Button>
      </div>
    </Bloco>
  );
}
