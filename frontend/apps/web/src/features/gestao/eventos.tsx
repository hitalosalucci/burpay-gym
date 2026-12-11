'use client';

import { useState } from 'react';
import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { EventoNaGestao } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  Sheet,
  Skeleton,
  Stepper,
  Toggle,
  cn,
  useToast,
} from '@burpay/ui';
import {
  formatarData,
  formatarDiaCurto,
  formatarHora,
  formatarMesAno,
  formatarPreco,
} from '@burpay/ui/formatos';
import { CheckCirculo, Mais, Megafone, Relogio } from '@burpay/ui/icones';
import { useCriarEvento, useEventosDaGestao } from '@/data/gestao/gestao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { baixarCsv, lerReais, reais } from './apresentacao';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const FOLHAS = ['novo'] as const;

const quando = (e: EventoNaGestao) =>
  `${formatarDiaCurto(e.inicio).toUpperCase()} ${formatarData(e.inicio)} · ${formatarHora(e.inicio)} às ${formatarHora(e.fim)}`;

/** /dashboard/events: próximos e passados, inscritos por categoria, pagamentos e evento novo. */
export function EventosDaGestaoTela() {
  const eventos = useEventosDaGestao();
  const [{ evento, folha }, setUrl] = useQueryStates(
    {
      evento: parseAsString,
      folha: literalNaUrl(FOLHAS),
    },
    { urlKeys: { evento: 'event', folha: 'sheet' } },
  );
  const lista = eventos.data ?? [];
  const proximos = lista.filter((e) => !e.encerrado);
  const sel = lista.find((e) => e.id === evento) ?? proximos[0] ?? lista[0] ?? null;
  const emInscricoes = proximos.reduce((t, e) => t + e.recebidoCentavos, 0);

  return (
    <CascaDaGestao secao="eventos">
      <CabecalhoDaGestao
        sobre={`${proximos.length} ${proximos.length === 1 ? 'próximo' : 'próximos'} · ${reais(emInscricoes)} em inscrições`}
        titulo="Eventos"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            onClick={() => void setUrl({ folha: 'novo' })}
          >
            NOVO EVENTO
          </Button>
        }
      />
      {eventos.isPending ? (
        <Carregando rotulo="Carregando os eventos" className="lg:grid lg:grid-cols-[1fr_1.4fr]">
          <Skeleton className="h-64" />
          <Skeleton className="h-96" />
        </Carregando>
      ) : eventos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os eventos"
          erro={eventos.error}
          refazer={() => void eventos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          objeto="cone"
          titulo="Nenhum evento ainda"
          texto="Throwdown, aulão de fim de ano ou workshop: crie e receba as inscrições pelo app."
          acao={<Button onClick={() => void setUrl({ folha: 'novo' })}>CRIAR EVENTO</Button>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-start">
          <section aria-label="Eventos" className="flex flex-col gap-2">
            {lista.map((e) => {
              const ativo = e.id === sel?.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => void setUrl({ evento: e.id })}
                  className={cn(
                    'flex items-center gap-3 rounded-card border bg-surface p-3 text-left transition-colors',
                    ativo
                      ? 'border-2 border-solid border-accent bg-accent-soft'
                      : 'border-solid border-border hover:bg-surface-raised',
                    e.encerrado && !ativo ? 'opacity-70' : '',
                  )}
                >
                  <span className="flex w-12 shrink-0 flex-col items-center leading-none">
                    <span className="text-[11px] font-semibold tracking-[1px] text-text-muted">
                      {formatarMesAno(e.inicio).slice(0, 3)}
                    </span>
                    <span className="font-display text-[28px] font-extrabold">
                      {formatarData(e.inicio).slice(0, 2)}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[16px] font-semibold">{e.titulo}</span>
                    <span className="truncate text-[13px] text-text-muted">
                      {e.precoCentavos ? formatarPreco(e.precoCentavos) : 'Grátis'} ·{' '}
                      {e.capacidade ? `${e.inscritos}/${e.capacidade}` : e.inscritos} inscritos
                    </span>
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-[12px] font-semibold',
                      e.encerrado ? 'text-text-muted' : 'text-success',
                    )}
                  >
                    {e.encerrado ? <CheckCirculo tamanho={14} /> : <Relogio tamanho={14} />}
                    {e.encerrado ? 'Encerrado' : 'Inscrições abertas'}
                  </span>
                </button>
              );
            })}
          </section>
          {sel ? <Detalhe e={sel} /> : null}
        </div>
      )}
      <NovoEventoFolha
        aberta={folha === 'novo'}
        aoFechar={(id) => void setUrl({ folha: null, evento: id ?? evento })}
      />
    </CascaDaGestao>
  );
}

function Detalhe({ e }: { e: EventoNaGestao }) {
  const maior = Math.max(1, ...e.categorias.map((c) => c.inscritos));
  return (
    <Bloco rotulo="Detalhe do evento" className="lg:sticky lg:top-6">
      <span className="text-[13px] font-semibold tracking-[1px] text-text-muted">
        {quando(e)} · {e.precoCentavos ? formatarPreco(e.precoCentavos) : 'GRÁTIS'}
      </span>
      <h2 className="m-0 font-display text-[30px] leading-none font-extrabold uppercase">
        {e.titulo}
      </h2>
      <div className="flex flex-wrap gap-2">
        <Button
          variante="secundario"
          tamanho="pequeno"
          disabled={!e.lista.length}
          onClick={() =>
            baixarCsv(`inscritos-${e.id}.csv`, [
              ['Atleta', 'Categoria', 'Camiseta', 'Pagamento'],
              ...e.lista.map((p) => [
                p.nome,
                p.categoria ?? '',
                p.camiseta ?? '',
                p.pagoEm ? `Pago em ${formatarData(p.pagoEm)}` : 'Pendente',
              ]),
            ])
          }
        >
          Exportar lista
        </Button>
        {!e.encerrado ? (
          <Button
            tamanho="pequeno"
            icone={<Megafone tamanho={16} />}
            render={<LinkAcademia href="/dashboard/notices/new" />}
          >
            AVISAR INSCRITOS
          </Button>
        ) : null}
      </div>
      <div className="grid grid-cols-3 gap-2 border-y border-solid border-border py-3">
        <span className="flex flex-col">
          <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
            {e.inscritos}
            {e.capacidade ? (
              <span className="text-[18px] text-text-muted">/{e.capacidade}</span>
            ) : null}
          </span>
          <span className="text-[13px] text-text-muted">inscritos</span>
        </span>
        <span className="flex flex-col">
          <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
            {reais(e.recebidoCentavos)}
          </span>
          <span className="text-[13px] text-text-muted">recebido via Pix</span>
        </span>
        <span className="flex flex-col">
          <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
            {formatarData(`${e.inscricaoAte}T12:00:00-03:00`)}
          </span>
          <span className="text-[13px] text-text-muted">fim das inscrições</span>
        </span>
      </div>
      {e.categorias.length ? (
        <div className="flex flex-col gap-2">
          <TituloDeSecao>Por categoria</TituloDeSecao>
          {e.categorias.map((c) => (
            <div key={c.nome} className="flex flex-col gap-1">
              <span className="flex justify-between text-[14px]">
                <span>{c.nome}</span>
                <span className="font-semibold tabular-nums">{c.inscritos}</span>
              </span>
              <span className="block h-2 bg-border">
                <span
                  className="block h-full bg-accent"
                  style={{ width: `${(c.inscritos / maior) * 100}%` }}
                />
              </span>
            </div>
          ))}
        </div>
      ) : null}
      {e.lista.length ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="text-[12px] tracking-[1px] text-text-muted uppercase">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Atleta
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Categoria
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Camiseta
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Pagamento
                </th>
              </tr>
            </thead>
            <tbody>
              {e.lista.map((p) => (
                <tr key={p.nome} className="border-t border-solid border-border">
                  <td className="py-2 pr-3 font-semibold">{p.nome}</td>
                  <td className="py-2 pr-3 text-text-muted">{p.categoria ?? '—'}</td>
                  <td className="py-2 pr-3 text-text-muted">{p.camiseta ?? '—'}</td>
                  <td className={cn('py-2', p.pagoEm ? 'text-success' : 'text-warning')}>
                    {p.pagoEm ? `Pago ${formatarData(p.pagoEm)}` : 'Pix pendente'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {e.inscritos > e.lista.length ? (
            <p className="m-0 pt-2 text-[13px] text-text-muted">
              Mais {e.inscritos - e.lista.length} inscritos de outros boxes e convidados.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="m-0 text-[14px] text-text-muted">Ninguém se inscreveu ainda.</p>
      )}
    </Bloco>
  );
}

function NovoEventoFolha({
  aberta,
  aoFechar,
}: {
  aberta: boolean;
  aoFechar: (id?: string) => void;
}) {
  const criar = useCriarEvento();
  const { mostrar } = useToast();
  const hoje = diaISO(useAgora());
  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('09:00');
  const [horas, setHoras] = useState(3);
  const [preco, setPreco] = useState('');
  const [limite, setLimite] = useState(true);
  const [vagas, setVagas] = useState(40);
  const [ate, setAte] = useState('');
  const [categorias, setCategorias] = useState('');
  const [camiseta, setCamiseta] = useState(false);
  const [tentou, setTentou] = useState(false);
  const erros = {
    titulo: titulo.trim().length < 3 ? 'Dê um nome ao evento.' : undefined,
    data: !data || data < hoje ? 'Escolha uma data de hoje em diante.' : undefined,
    ate: !ate
      ? 'Escolha até quando vão as inscrições.'
      : data && ate > data
        ? 'As inscrições fecham até o dia do evento.'
        : undefined,
  };
  const valido = !Object.values(erros).some(Boolean);
  const fechar = (id?: string) => {
    setTitulo('');
    setResumo('');
    setData('');
    setAte('');
    setPreco('');
    setCategorias('');
    setTentou(false);
    criar.reset();
    aoFechar(id);
  };
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="NOVO EVENTO"
      descricao="Aparece em Eventos no app de todos os alunos, com inscrição e Pix."
      acoes={
        <Button
          bloco
          carregando={criar.isPending}
          onClick={() => {
            setTentou(true);
            if (!valido) return;
            criar.mutate(
              {
                titulo: titulo.trim(),
                resumo: resumo.trim(),
                data,
                hora,
                duracaoMin: horas * 60,
                precoCentavos: lerReais(preco) ?? 0,
                capacidade: limite ? vagas : null,
                inscricaoAte: ate,
                categorias: categorias
                  .split(',')
                  .map((c) => c.trim())
                  .filter(Boolean)
                  .slice(0, 5),
                pedeCamiseta: camiseta,
              },
              {
                onSuccess: (e) => {
                  mostrar({
                    texto: `${e.titulo} criado. Os alunos já podem se inscrever.`,
                    tom: 'sucesso',
                  });
                  fechar(e.id);
                },
              },
            );
          }}
        >
          CRIAR EVENTO
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          rotulo="Nome"
          value={titulo}
          maxLength={40}
          placeholder="Throwdown de verão"
          onChange={(e) => setTitulo(e.target.value)}
          erro={tentou ? erros.titulo : undefined}
        />
        <Field
          rotulo="Resumo (opcional)"
          value={resumo}
          maxLength={80}
          placeholder="Em dupla, 3 provas"
          onChange={(e) => setResumo(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            rotulo="Data"
            type="date"
            min={hoje}
            value={data}
            onChange={(e) => setData(e.target.value)}
            erro={tentou ? erros.data : undefined}
          />
          <Field
            rotulo="Começa às"
            type="time"
            step={900}
            value={hora}
            onChange={(e) => setHora(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold">Duração</span>
          <Stepper
            compacto
            valor={horas}
            min={1}
            max={12}
            unidade="h"
            rotuloMenos="Menos horas"
            rotuloMais="Mais horas"
            aoMudar={setHoras}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field
            rotulo="Preço (R$)"
            inputMode="decimal"
            placeholder="Grátis"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
          />
          <Field
            rotulo="Inscrições até"
            type="date"
            min={hoje}
            max={data || undefined}
            value={ate}
            onChange={(e) => setAte(e.target.value)}
            erro={tentou ? erros.ate : undefined}
          />
        </div>
        <Toggle rotulo="Limitar vagas" checked={limite} aoMudar={setLimite} />
        {limite ? (
          <div className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-semibold">Vagas</span>
            <Stepper
              compacto
              valor={vagas}
              min={1}
              max={500}
              unidade="vagas"
              rotuloMenos="Menos vagas"
              rotuloMais="Mais vagas"
              aoMudar={setVagas}
            />
          </div>
        ) : null}
        <Field
          rotulo="Categorias (opcional)"
          placeholder="RX, Scaled, Iniciante"
          ajuda="Separe por vírgula, até 5."
          value={categorias}
          onChange={(e) => setCategorias(e.target.value)}
        />
        <Toggle rotulo="Pedir tamanho de camiseta" checked={camiseta} aoMudar={setCamiseta} />
        {criar.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(criar.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
