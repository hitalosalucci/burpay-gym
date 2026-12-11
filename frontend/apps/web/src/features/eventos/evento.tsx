'use client';

import { useState } from 'react';
import type { Evento, Inscricao, TamanhoDeCamiseta } from '@burpay/contracts';
import {
  Button,
  Carregando,
  EmptyState,
  OptionPills,
  RadioCards,
  Skeleton,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarDiaCurto, formatarHora, formatarReais } from '@burpay/ui/formatos';
import { useEvento, useInscrever } from '@/data/eventos/eventos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { BlocoPix } from '../pagamento/bloco-pix';
import { inscricaoAberta, numeroDoAtleta, precoDoEvento, vagasRestantes } from './apresentacao';

const TAMANHOS: TamanhoDeCamiseta[] = ['PP', 'P', 'M', 'G', 'GG'];

/** /eventos/[id]: detalhe, inscrição (categoria, camiseta), Pix e o ingresso. */
export function DetalheDoEvento({ id }: { id: string }) {
  const evento = useEvento(id);
  const e = evento.data;
  const minha = e?.minhaInscricao;
  const passo = !minha ? 'FORMULÁRIO' : minha.status === 'pendente' ? 'PAGAMENTO' : 'INSCRITO';
  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/eventos"
        rotuloVoltar="Voltar para eventos"
        sobre={`EVENTO · ${passo}`}
        titulo="Evento"
      />
      {evento.isPending ? (
        <Carregando rotulo="Carregando o evento">
          <Skeleton className="h-24 w-3/4" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-48 w-full rounded-card" />
        </Carregando>
      ) : evento.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o evento."
          erro={evento.error}
          refazer={() => void evento.refetch()}
        />
      ) : !e ? (
        <EmptyState
          tamanho="tela"
          objeto="cone"
          titulo="Evento não encontrado"
          texto="Ele pode ter sido cancelado."
          acao={<Button render={<LinkAcademia href="/eventos" />}>VER EVENTOS</Button>}
        />
      ) : !minha ? (
        <Formulario e={e} />
      ) : minha.status === 'pendente' ? (
        <Pagamento e={e} inscricao={minha} />
      ) : (
        <Ingresso e={e} inscricao={minha} />
      )}
    </TelaInterna>
  );
}

function Resumo({ e }: { e: Evento }) {
  const vagas = vagasRestantes(e);
  const mesmoDia = formatarData(e.inicio) === formatarData(e.fim);
  return (
    <section className="flex flex-col gap-3">
      <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold uppercase">
        {e.titulo}
      </h1>
      <dl className="m-0 flex flex-wrap gap-2">
        <Dado rotulo="DATA" valor={`${formatarDiaCurto(e.inicio)} ${formatarData(e.inicio)}`} />
        <Dado
          rotulo="HORA"
          valor={
            mesmoDia ? `${formatarHora(e.inicio)}–${formatarHora(e.fim)}` : formatarHora(e.inicio)
          }
        />
        <Dado
          rotulo="VAGAS"
          valor={
            vagas === null ? 'Aberto' : e.capacidade ? `${vagas} de ${e.capacidade}` : String(vagas)
          }
        />
      </dl>
      <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
        {e.descricao}
        {/inscri[çc][ãa]o at[ée]/i.test(e.descricao)
          ? ''
          : ` Inscrição até ${formatarData(`${e.inscricaoAte}T12:00:00-03:00`)}.`}
      </p>
    </section>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex flex-[1_1_auto] flex-col gap-0.5 rounded-ctl border border-solid border-border px-2.5 py-2">
      <dt className="text-[11px] font-semibold tracking-[1px] text-text-muted">{rotulo}</dt>
      <dd className="m-0 font-semibold whitespace-nowrap tabular-nums">{valor}</dd>
    </div>
  );
}

function Formulario({ e }: { e: Evento }) {
  const agora = useAgora();
  const inscrever = useInscrever();
  const { mostrar } = useToast();
  const [categoria, setCategoria] = useState<string | null>(null);
  const [camiseta, setCamiseta] = useState<TamanhoDeCamiseta | null>(null);
  const [erros, setErros] = useState<{ categoria?: string; camiseta?: string }>({});
  const aberta = inscricaoAberta(e, agora);
  const vagas = vagasRestantes(e);
  const nomeDaCategoria = e.categorias.find((c) => c.id === categoria)?.nome;

  async function enviar() {
    const novo = {
      categoria: e.categorias.length && !categoria ? 'Escolha a categoria.' : undefined,
      camiseta: e.pedeCamiseta && !camiseta ? 'Escolha o tamanho.' : undefined,
    };
    setErros(novo);
    if (novo.categoria || novo.camiseta) return;
    try {
      await inscrever.mutateAsync({ eventoId: e.id, categoriaId: categoria, camiseta });
      if (!e.precoCentavos) mostrar({ texto: 'Inscrição confirmada.', tom: 'sucesso' });
    } catch (err) {
      mostrar({ texto: textoDoErro(err), tom: 'erro' });
    }
  }

  if (!aberta || vagas === 0) {
    return (
      <>
        <Resumo e={e} />
        <EmptyState
          objeto="cone"
          titulo={vagas === 0 ? 'Vagas esgotadas' : 'Inscrições encerradas'}
          texto="Fale com a recepção se quiser entrar na lista de espera."
          acao={<Button render={<LinkAcademia href="/eventos" />}>VER OUTROS EVENTOS</Button>}
        />
      </>
    );
  }

  return (
    <>
      <Resumo e={e} />
      {e.categorias.length ? (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
            CATEGORIA
          </span>
          <RadioCards
            rotulo="Categoria"
            valor={categoria}
            aoMudar={(v) => {
              setCategoria(v);
              setErros((x) => ({ ...x, categoria: undefined }));
            }}
            opcoes={e.categorias.map((c) => ({
              valor: c.id,
              titulo: c.nome,
              descricao: c.descricao,
              disabled: c.vagas === 0,
              lado:
                c.vagas === null ? null : (
                  <span
                    className={
                      c.vagas <= 3
                        ? 'text-[13px] font-semibold text-warning'
                        : 'text-[13px] text-text-muted'
                    }
                  >
                    {c.vagas === 0 ? 'Esgotada' : c.vagas === 1 ? '1 vaga' : `${c.vagas} vagas`}
                  </span>
                ),
            }))}
          />
          {erros.categoria ? (
            <span role="alert" className="text-[13px] font-semibold text-danger">
              {erros.categoria}
            </span>
          ) : null}
        </div>
      ) : null}
      {e.pedeCamiseta ? (
        <OptionPills
          rotulo="Camiseta"
          layout="faixa"
          valor={camiseta}
          aoMudar={(v) => {
            setCamiseta(v);
            setErros((x) => ({ ...x, camiseta: undefined }));
          }}
          opcoes={TAMANHOS.map((t) => ({ valor: t, rotulo: t }))}
          erro={erros.camiseta}
        />
      ) : null}
      <div className="mt-auto flex flex-col gap-2 pt-2">
        <div className="flex items-baseline justify-between text-[15px]">
          <span className="text-text-muted">
            Inscrição{nomeDaCategoria ? ` · ${nomeDaCategoria}` : ''}
          </span>
          <strong className="font-display text-[24px]">
            {e.precoCentavos ? formatarReais(e.precoCentavos) : 'Grátis'}
          </strong>
        </div>
        <Button bloco carregando={inscrever.isPending} onClick={() => void enviar()}>
          {e.precoCentavos ? 'INSCREVER E PAGAR COM PIX' : 'CONFIRMAR INSCRIÇÃO'}
        </Button>
      </div>
    </>
  );
}

function Pagamento({ e, inscricao }: { e: Evento; inscricao: Inscricao }) {
  const categoria = e.categorias.find((c) => c.id === inscricao.categoriaId)?.nome;
  return (
    <>
      <div className="flex flex-col gap-0.5">
        <span className="font-display text-[48px] leading-none font-extrabold tabular-nums">
          {formatarReais(e.precoCentavos)}
        </span>
        <span className="text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
          {e.titulo}
          {categoria ? ` · ${categoria}` : ''}
        </span>
      </div>
      <BlocoPix
        referencia={{ tipo: 'evento', inscricaoId: inscricao.id }}
        nota="Pague em até 30 min para garantir a vaga."
        aoPagar={() => undefined}
      />
    </>
  );
}

function Ingresso({ e, inscricao }: { e: Evento; inscricao: Inscricao }) {
  const sessao = useSessao();
  const categoria = e.categorias.find((c) => c.id === inscricao.categoriaId)?.nome;
  return (
    <>
      <h1 className="m-0 font-display text-[52px] leading-[.9] font-extrabold">
        INSCRIÇÃO
        <br />
        CONFIRMADA
      </h1>
      <section
        aria-label="Sua inscrição"
        className="flex flex-col rounded-card border-2 border-solid border-accent bg-surface"
      >
        <div className="flex items-start justify-between gap-3 border-b border-dashed border-border p-4">
          <span className="flex flex-col">
            <span className="font-display text-[20px] leading-tight font-bold uppercase">
              {e.titulo}
            </span>
            {categoria ? <span className="text-[14px] text-text-muted">{categoria}</span> : null}
          </span>
          <span className="font-display text-[36px] leading-none font-extrabold text-accent-ink tabular-nums">
            {numeroDoAtleta(inscricao.numero)}
          </span>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-3 p-4">
          <Campo rotulo="ATLETA" valor={sessao.data?.nome ?? ''} />
          {inscricao.camiseta ? <Campo rotulo="CAMISETA" valor={inscricao.camiseta} /> : null}
          <Campo
            rotulo="CHEGADA"
            valor={`${formatarDiaCurto(e.inicio)} ${formatarData(e.inicio)}, ${e.chegada ?? formatarHora(e.inicio)}`}
          />
          <Campo rotulo="PAGO" valor={e.precoCentavos ? `${precoDoEvento(e)} · Pix` : 'Grátis'} />
        </dl>
      </section>
      {e.observacao ? <p className="m-0 text-[14px] text-text-muted">{e.observacao}</p> : null}
      <Button bloco className="mt-auto" render={<LinkAcademia href="/eventos?aba=minhas" />}>
        VER MEUS EVENTOS
      </Button>
    </>
  );
}

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[11px] font-semibold tracking-[1px] text-text-muted">{rotulo}</dt>
      <dd className="m-0 font-semibold">{valor}</dd>
    </div>
  );
}
