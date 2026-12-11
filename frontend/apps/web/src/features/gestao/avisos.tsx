'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseAsString, useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type {
  AvisoNaGestao,
  CategoriaAviso,
  FormatoDoAviso,
  PublicoDoAviso,
} from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  CATEGORIAS_DE_AVISO,
  Carregando,
  EmptyState,
  Field,
  OptionPills,
  SeloDeAviso,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarHaQuanto, formatarHora } from '@burpay/ui/formatos';
import { Check, Mais, SetaDireita } from '@burpay/ui/icones';
import {
  useAvisosDaGestao,
  useLembrarAviso,
  usePublicarAviso,
  usePublicosDoAviso,
} from '@/data/gestao/gestao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TopoDaTela } from '../aluno/estados';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const ROTULO_DO_FORMATO: Record<FormatoDoAviso, string> = {
  push: 'Push',
  modal: 'Modal',
  banner: 'Banner',
  card: 'Card na home',
};
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/* ------------------------------------------------------------------ lista */

/** /dashboard/notices: avisos enviados, quem abriu e quem confirmou; lembrar quem falta. */
export function AvisosDaGestaoTela() {
  const avisos = useAvisosDaGestao();
  const t = useAgora();
  const [escolhido, setEscolhido] = useQueryState('notice', parseAsString);
  const lista = avisos.data ?? [];
  const sel = lista.find((a) => a.id === escolhido) ?? lista[0] ?? null;
  const semana = lista.filter(
    (a) => t.getTime() - Date.parse(a.publicadoEm) < 7 * 86_400_000,
  ).length;

  return (
    <CascaDaGestao secao="avisos">
      <CabecalhoDaGestao
        sobre={`${semana} ${semana === 1 ? 'aviso' : 'avisos'} na última semana`}
        titulo="Avisos"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            render={<LinkAcademia href="/dashboard/notices/new" />}
          >
            NOVO AVISO
          </Button>
        }
      />
      {avisos.isPending ? (
        <Carregando rotulo="Carregando os avisos">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </Carregando>
      ) : avisos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os avisos"
          erro={avisos.error}
          refazer={() => void avisos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          objeto="cone"
          titulo="Nenhum aviso enviado"
          texto="Mudança de horário, evento ou recado do coach: avise todo mundo de uma vez."
          acao={<Button render={<LinkAcademia href="/dashboard/notices/new" />}>NOVO AVISO</Button>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] lg:items-start">
          <section
            aria-label="Avisos enviados"
            className="rounded-card border border-solid border-border bg-surface"
          >
            <ul className="m-0 flex list-none flex-col p-0">
              {lista.map((a) => {
                const ativo = a.id === sel?.id;
                return (
                  <li key={a.id} className="border-t border-solid border-border first:border-t-0">
                    <button
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => void setEscolhido(a.id)}
                      className={cn(
                        'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left transition-colors xl:grid-cols-[auto_minmax(0,1.6fr)_1fr_1fr_auto]',
                        ativo ? 'bg-accent-soft' : 'hover:bg-surface-raised',
                      )}
                    >
                      <SeloDeAviso categoria={a.categoria} tamanho={36} />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-[15px] font-semibold">{a.titulo}</span>
                        <span className="truncate text-[13px] text-text-muted">
                          {formatarHaQuanto(a.publicadoEm, t)} · {a.autor}
                        </span>
                      </span>
                      <span className="hidden text-[13px] text-text-muted xl:block">
                        {a.formatos.map((f) => ROTULO_DO_FORMATO[f]).join(' · ')}
                      </span>
                      <span className="hidden text-[13px] text-text-muted xl:block">
                        {a.publico.rotulo} · {a.publico.total}
                      </span>
                      <span className="flex flex-col items-end text-[13px] tabular-nums">
                        <span className="font-semibold">
                          {pct(a.abriram, a.publico.total)}% abriram
                        </span>
                        <span className="text-text-muted">
                          {a.confirmaram === null
                            ? 'não pede confirmação'
                            : `${pct(a.confirmaram, a.publico.total)}% confirmaram`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          {sel ? <Metricas a={sel} /> : null}
        </div>
      )}
    </CascaDaGestao>
  );
}

function Metricas({ a }: { a: AvisoNaGestao }) {
  const lembrar = useLembrarAviso();
  const { mostrar } = useToast();
  const t = useAgora();
  const faltam = a.confirmaram === null ? 0 : a.publico.total - a.confirmaram;
  const funil: [string, number, string][] = [
    ['Entregues', a.publico.total, 'bg-text-muted'],
    ['Abriram', a.abriram, 'bg-text-muted'],
    ...(a.confirmaram === null
      ? []
      : [['Confirmaram leitura', a.confirmaram, 'bg-accent'] as [string, number, string]]),
  ];
  return (
    <Bloco rotulo="Métricas do aviso" className="lg:sticky lg:top-6">
      <span className="text-[13px] text-text-muted">
        {formatarHaQuanto(a.publicadoEm, t)} ·{' '}
        {a.formatos.map((f) => ROTULO_DO_FORMATO[f]).join(' · ')}
      </span>
      <h2 className="m-0 font-display text-[26px] leading-none font-extrabold uppercase">
        {a.titulo}
      </h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {funil.map(([rotulo, n, cor]) => (
          <li key={rotulo} className="flex flex-col gap-1">
            <span className="flex justify-between text-[14px]">
              <span className="text-text-muted">{rotulo}</span>
              <span className="font-semibold tabular-nums">
                {n} · {pct(n, a.publico.total)}%
              </span>
            </span>
            <span className="block h-2 bg-border">
              <span
                className={cn('block h-full transition-[width] duration-500', cor)}
                style={{ width: `${pct(n, a.publico.total)}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      {a.confirmaram !== null && faltam > 0 ? (
        <div className="flex flex-col gap-2 border-t border-solid border-border pt-3">
          <div className="flex items-center justify-between gap-2">
            <TituloDeSecao>Ainda não confirmaram · {faltam}</TituloDeSecao>
            <Button
              variante="secundario"
              tamanho="pequeno"
              carregando={lembrar.isPending}
              onClick={() =>
                lembrar.mutate(a.id, {
                  onSuccess: (n) =>
                    mostrar({
                      texto: `Lembrete enviado para ${n} ${n === 1 ? 'pessoa' : 'pessoas'}.`,
                      tom: 'sucesso',
                    }),
                  onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                })
              }
            >
              Lembrar todos
            </Button>
          </div>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[14px]">
            {a.faltam.map((p) => (
              <li key={p.nome} className="flex justify-between gap-2">
                <span>{p.nome}</span>
                <span className="text-text-muted">
                  {p.abriuEm ? `abriu ${formatarHora(p.abriuEm)}` : 'não abriu'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : a.confirmaram !== null ? (
        <p className="m-0 text-[14px] text-success">Todo mundo confirmou.</p>
      ) : null}
    </Bloco>
  );
}

/* ------------------------------------------------------------------ novo */

const PUBLICOS = ['todos', 'em-risco', 'atrasados', 'novos'] as const;
const ROTULO_DO_PUBLICO: Record<PublicoDoAviso, string> = {
  todos: 'Todos',
  'em-risco': 'Em risco',
  atrasados: 'Em atraso',
  novos: 'Novos',
};
const CATEGORIAS: CategoriaAviso[] = ['geral', 'aula', 'evento', 'treino', 'pagamento'];

/** /dashboard/notices/new: título, texto, onde aparece, para quem e até quando, com prévia. */
export function NovoAvisoTela() {
  const { academia } = useAcademiaAtual();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const t = useAgora();
  const [publicoNaUrl] = useQueryState('audience', literalNaUrl(PUBLICOS));
  const publicos = usePublicosDoAviso();
  const publicar = usePublicarAviso();
  const { mostrar } = useToast();
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState<CategoriaAviso>('geral');
  const [formatos, setFormatos] = useState<FormatoDoAviso[]>(['push', 'card']);
  const [publico, setPublico] = useState<PublicoDoAviso>(publicoNaUrl ?? 'todos');
  const [ate, setAte] = useState('');
  const [tentou, setTentou] = useState(false);
  const total = publicos.data?.[publico];
  const fica = formatos.includes('banner') || formatos.includes('card');
  const erros = {
    titulo: titulo.trim().length < 3 ? 'Escreva um título.' : undefined,
    texto: texto.trim().length < 3 ? 'Escreva o aviso.' : undefined,
    formatos: formatos.length ? undefined : 'Escolha onde o aviso aparece.',
    ate: ate && ate < diaISO(t) ? 'Escolha hoje ou depois.' : undefined,
  };
  const valido = !Object.values(erros).some(Boolean);
  const alternar = (f: FormatoDoAviso) =>
    setFormatos((atual) => (atual.includes(f) ? atual.filter((x) => x !== f) : [...atual, f]));

  return (
    <CascaDaGestao secao="avisos">
      <TopoDaTela
        voltar="/dashboard/notices"
        rotuloVoltar="Voltar para os avisos"
        sobre="Avisos"
        titulo="Novo aviso"
      />
      <form
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]"
        onSubmit={(e) => {
          e.preventDefault();
          setTentou(true);
          if (!valido) return;
          publicar.mutate(
            {
              titulo: titulo.trim(),
              texto: texto.trim(),
              categoria,
              formatos,
              publico,
              ate: ate || null,
            },
            {
              onSuccess: (a) => {
                mostrar({
                  texto: `Aviso publicado para ${a.publico.total} pessoas.`,
                  tom: 'sucesso',
                });
                router.push(rota(`/dashboard/notices?notice=${a.id}`));
              },
            },
          );
        }}
      >
        <div className="flex flex-col gap-4">
          <Field
            rotulo="Título"
            value={titulo}
            maxLength={60}
            placeholder="Box fechado no Natal"
            onChange={(e) => setTitulo(e.target.value)}
            erro={tentou ? erros.titulo : undefined}
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
              Texto
            </span>
            <textarea
              value={texto}
              maxLength={500}
              rows={4}
              placeholder="Sexta, 25/12, sem aulas. Reservas canceladas e a semana não conta contra a sequência."
              onChange={(e) => setTexto(e.target.value)}
              aria-invalid={tentou && !!erros.texto}
              className="min-h-28 rounded-ctl border border-solid border-border-strong bg-surface p-3 text-[16px] leading-[1.4] text-text outline-none placeholder:text-text-disabled focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40"
            />
            <span className="flex justify-between text-[13px]">
              <span className="text-danger">{tentou ? erros.texto : null}</span>
              <span className="text-text-muted tabular-nums">{texto.length}/500</span>
            </span>
          </label>
          <OptionPills
            rotulo="Tipo"
            opcoes={CATEGORIAS.map((c) => ({ valor: c, rotulo: CATEGORIAS_DE_AVISO[c].rotulo }))}
            valor={categoria}
            aoMudar={setCategoria}
          />
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
              Onde aparece · combine à vontade
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(ROTULO_DO_FORMATO) as FormatoDoAviso[]).map((f) => {
                const ligado = formatos.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={ligado}
                    onClick={() => alternar(f)}
                    className={cn(
                      'flex h-12 items-center gap-2.5 rounded-ctl border border-solid px-3 text-[15px] font-semibold transition-colors',
                      ligado
                        ? 'border-accent bg-surface-raised'
                        : 'border-border bg-transparent text-text-muted',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-5 items-center justify-center rounded-[4px] border-2 border-solid',
                        ligado ? 'border-accent bg-accent text-on-accent' : 'border-text-disabled',
                      )}
                    >
                      {ligado ? <Check tamanho={14} /> : null}
                    </span>
                    {ROTULO_DO_FORMATO[f]}
                  </button>
                );
              })}
            </div>
            {tentou && erros.formatos ? (
              <span className="text-[13px] text-danger">{erros.formatos}</span>
            ) : null}
          </fieldset>
          <OptionPills
            rotulo="Para quem"
            opcoes={PUBLICOS.map((p) => ({
              valor: p,
              rotulo: publicos.data
                ? `${ROTULO_DO_PUBLICO[p]} · ${publicos.data[p]}`
                : ROTULO_DO_PUBLICO[p],
            }))}
            valor={publico}
            aoMudar={setPublico}
          />
          {fica ? (
            <Field
              rotulo="Fica no ar até (opcional)"
              type="date"
              min={diaISO(t)}
              value={ate}
              onChange={(e) => setAte(e.target.value)}
              ajuda="Sem data, sai quando você publicar outro aviso."
              erro={tentou ? erros.ate : undefined}
            />
          ) : null}
        </div>

        <aside className="flex flex-col gap-3">
          <section
            aria-label="Pré-visualização"
            className="flex flex-col gap-2.5 rounded-card border border-solid border-border bg-surface p-3"
          >
            <TituloDeSecao>Pré-visualização</TituloDeSecao>
            {formatos.includes('push') ? (
              <div className="flex gap-2.5 rounded-card bg-surface-raised p-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-ctl bg-accent font-display text-[13px] font-extrabold text-on-accent">
                  {academia.marca.sigla}
                </span>
                <span className="flex min-w-0 flex-col text-[13px]">
                  <strong className="truncate">
                    {academia.marca.nomeCurto} · {titulo || 'Título do aviso'}
                  </strong>
                  <span className="line-clamp-2 text-text-muted">
                    {texto || 'O texto aparece aqui.'}
                  </span>
                </span>
              </div>
            ) : null}
            {formatos.includes('banner') ? (
              <div className="rounded-ctl border-l-4 border-solid border-accent bg-accent-soft px-3 py-2 text-[13px]">
                <strong>{titulo || 'Título do aviso'}</strong>
                <span className="text-text-muted"> · banner no topo do início</span>
              </div>
            ) : null}
            {formatos.includes('card') ? (
              <div className="flex items-center gap-2.5 rounded-card border border-solid border-border p-2.5 text-[13px]">
                <SeloDeAviso categoria={categoria} tamanho={28} />
                <span className="min-w-0 flex-1 truncate font-semibold">
                  {titulo || 'Título do aviso'}
                </span>
                <SetaDireita tamanho={14} className="text-text-muted" />
              </div>
            ) : null}
            {formatos.includes('modal') ? (
              <p className="m-0 text-[13px] text-text-muted">
                Modal: aparece uma vez ao abrir o app, com o botão “Li e entendi”, e conta quem
                confirmou.
              </p>
            ) : null}
          </section>
          {publicar.isError ? (
            <Banner tom="perigo" anunciar>
              {textoDoErro(publicar.error)}
            </Banner>
          ) : null}
          <Button type="submit" bloco carregando={publicar.isPending} disabled={tentou && !valido}>
            {total !== undefined
              ? `PUBLICAR PARA ${total} ${total === 1 ? 'PESSOA' : 'PESSOAS'}`
              : 'PUBLICAR AVISO'}
          </Button>
          {ate ? (
            <span className="text-center text-[13px] text-text-muted">
              Banner e card ficam até {formatarData(`${ate}T12:00:00-03:00`)}.
            </span>
          ) : null}
        </aside>
      </form>
    </CascaDaGestao>
  );
}
