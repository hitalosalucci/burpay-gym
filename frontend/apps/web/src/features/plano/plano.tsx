'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { MeuPlano, Pagamento } from '@burpay/contracts';
import { planosParaSubir } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Sheet,
  Skeleton,
  StatusChip,
  useToast,
} from '@burpay/ui';
import { CheckCirculo } from '@burpay/ui/icones';
import { formatarData, formatarReais } from '@burpay/ui/formatos';
import {
  useHistoricoDePagamentos,
  useMeuPlano,
  useReativarRecorrencia,
  useUsarCartao,
  useVitrineDePlanos,
} from '@/data/planos/planos.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { CascaDoAluno } from '../aluno/casca';
import { ErroDaTela } from '../aluno/estados';
import { BlocoPix } from '../pagamento/bloco-pix';
import { FormularioDeCartao } from '../pagamento/formulario-de-cartao';
import {
  ROTULO_DO_PERIODO,
  SUFIXO_DO_PERIODO,
  meioDia,
  textoDaForma,
  textoDoLimite,
} from './apresentacao';

const FOLHAS = ['cartao'] as const;

/** /plan: plano do aluno, mensalidade em aberto, forma de pagamento e histórico. */
export function MeuPlanoTela() {
  const meu = useMeuPlano();
  return (
    <CascaDoAluno aba="conta" className="gap-4">
      <h1 className="m-0 font-display text-[36px] leading-none font-extrabold">MEU PLANO</h1>
      {meu.isPending ? (
        <Carregando rotulo="Carregando seu plano">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-24 w-full" />
        </Carregando>
      ) : meu.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir seu plano."
          erro={meu.error}
          refazer={() => void meu.refetch()}
        />
      ) : !meu.data.assinatura || !meu.data.plano || meu.data.assinatura.status === 'encerrada' ? (
        <EmptyState
          objeto="cadeado"
          titulo="Você está sem plano"
          texto="Escolha um plano para voltar a marcar aulas."
          acao={<Button render={<LinkAcademia href="/sign-up/plan" />}>ESCOLHER PLANO</Button>}
        />
      ) : (
        <Conteudo meu={meu.data} />
      )}
    </CascaDoAluno>
  );
}

function Conteudo({ meu }: { meu: MeuPlano }) {
  const a = meu.assinatura!;
  const plano = meu.plano!;
  const vitrine = useVitrineDePlanos();
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(FOLHAS));
  const preco = plano.precos.find((p) => p.periodo === a.periodo) ?? plano.precos[0]!;
  const podeSubir =
    a.status === 'ativa' &&
    !!vitrine.data &&
    planosParaSubir(vitrine.data, plano, a.periodo).length > 0;
  const emAberto = a.emAbertoCentavos > 0 && (a.status === 'atrasada' || a.status === 'bloqueada');

  return (
    <>
      {emAberto ? <Mensalidade meu={meu} /> : null}
      {a.status === 'pendente' ? (
        <Banner tom="info" titulo="Pagamento na recepção">
          Combine a forma de pagamento no balcão. Enquanto isso, a agenda fica liberada.
        </Banner>
      ) : null}
      {a.status === 'cancelada' ? <Cancelada meu={meu} /> : null}

      <section
        aria-label="Seu plano"
        className="flex flex-col rounded-card border border-solid border-border bg-surface"
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2.5">
          <span className="flex flex-col gap-0.5">
            <span className="font-display text-[24px] leading-none font-extrabold uppercase">
              {plano.nome} · {ROTULO_DO_PERIODO[a.periodo]}
            </span>
            <span className="text-[14px] text-text-muted">
              {formatarReais(preco.totalCentavos)} / {SUFIXO_DO_PERIODO[a.periodo]}
            </span>
          </span>
          <Situacao meu={meu} />
        </div>
        <Linha rotulo="Aulas" valor={textoDoLimite(plano.limite)} />
        <Linha rotulo="Forma" valor={textoDaForma(a)} />
        {a.status === 'cancelada' ? (
          <Linha
            rotulo="Treina até"
            valor={a.acessoAte ? formatarData(meioDia(a.acessoAte)) : '—'}
          />
        ) : (
          <Linha
            rotulo={emAberto ? 'Venceu em' : 'Próxima cobrança'}
            valor={a.proximoVencimento ? formatarData(meioDia(a.proximoVencimento)) : 'Na recepção'}
          />
        )}
        {a.status === 'ativa' || a.status === 'atrasada' || a.status === 'bloqueada' ? (
          <div className="flex flex-wrap gap-2 px-4 pt-1 pb-3.5">
            <Button tamanho="pequeno" variante="secundario" onClick={() => void setFolha('cartao')}>
              {a.metodo === 'cartao' ? 'Trocar cartão' : 'Usar cartão recorrente'}
            </Button>
            {podeSubir ? (
              <Button
                tamanho="pequeno"
                variante="secundario"
                render={<LinkAcademia href="/plan/change" />}
              >
                Subir de plano
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>

      <Historico />

      {a.status === 'ativa' && a.metodo !== 'manual' ? (
        <Button
          variante="fantasma"
          bloco
          className="mt-auto"
          render={<LinkAcademia href="/plan/cancel" />}
        >
          Cancelar recorrência
        </Button>
      ) : null}

      <FolhaDoCartao aberta={folha === 'cartao'} aoFechar={() => void setFolha(null)} />
    </>
  );
}

function Situacao({ meu }: { meu: MeuPlano }) {
  const a = meu.assinatura!;
  switch (a.status) {
    case 'ativa':
      return <StatusChip tom="sucesso">Em dia</StatusChip>;
    case 'atrasada':
      return <StatusChip tom="atencao">Atrasada</StatusChip>;
    case 'bloqueada':
      return <StatusChip tom="perigo">Bloqueada</StatusChip>;
    case 'cancelada':
      return <StatusChip tom="neutro">Cancelada</StatusChip>;
    case 'pendente':
      return <StatusChip tom="info">Pendente</StatusChip>;
    default:
      return null;
  }
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 border-t border-solid border-border px-4 text-[15px]">
      <span className="text-text-muted">{rotulo}</span>
      <span className="text-right font-semibold">{valor}</span>
    </div>
  );
}

function Mensalidade({ meu }: { meu: MeuPlano }) {
  const a = meu.assinatura!;
  const { mostrar } = useToast();
  const bloqueado = a.status === 'bloqueada';
  return (
    <section aria-label="Mensalidade em aberto" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 border-l-4 border-solid border-danger pl-3">
        <span className="text-[12px] font-semibold tracking-[1px] text-danger">
          {bloqueado ? 'CHECK-IN BLOQUEADO' : 'MENSALIDADE ATRASADA'} ·{' '}
          {a.diasDeAtraso === 1 ? '1 DIA' : `${a.diasDeAtraso} DIAS`} DE ATRASO
        </span>
        <span className="font-display text-[48px] leading-none font-extrabold tabular-nums">
          {formatarReais(a.emAbertoCentavos)}
        </span>
        <span className="text-[14px] text-text-muted">
          Pague com Pix e o check-in volta na hora.
        </span>
      </div>
      <BlocoPix
        referencia={{ tipo: 'mensalidade', assinaturaId: a.id }}
        aoPagar={(p: Pagamento) =>
          mostrar({
            texto: `Pagamento de ${formatarReais(p.centavos)} confirmado. Check-in liberado.`,
            tom: 'sucesso',
          })
        }
      />
    </section>
  );
}

function Cancelada({ meu }: { meu: MeuPlano }) {
  const a = meu.assinatura!;
  const reativar = useReativarRecorrencia();
  const { mostrar } = useToast();
  return (
    <Banner
      tom="atencao"
      titulo={`Recorrência cancelada. Você treina até ${a.acessoAte ? formatarData(meioDia(a.acessoAte)) : 'o fim do período'}.`}
      acao={
        <Button
          tamanho="pequeno"
          carregando={reativar.isPending}
          onClick={() =>
            reativar.mutate(undefined, {
              onSuccess: () => mostrar({ texto: 'Recorrência reativada.', tom: 'sucesso' }),
              onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
            })
          }
        >
          REATIVAR
        </Button>
      }
    >
      Sem novas cobranças. Reative para continuar depois dessa data.
    </Banner>
  );
}

function Historico() {
  const h = useHistoricoDePagamentos();
  const pagos = (h.data ?? []).filter((p) => p.status === 'pago').slice(0, 6);
  return (
    <section aria-label="Histórico" className="flex flex-col">
      <h2 className="m-0 pb-1 text-[12px] font-semibold tracking-[1px] text-text-muted">
        HISTÓRICO
      </h2>
      {h.isPending ? (
        <Carregando rotulo="Carregando o histórico">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </Carregando>
      ) : h.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o histórico."
          erro={h.error}
          refazer={() => void h.refetch()}
        />
      ) : !pagos.length ? (
        <p className="m-0 py-2 text-[14px] text-text-muted">Seus pagamentos aparecem aqui.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {pagos.map((p) => (
            <li
              key={p.id}
              className="flex min-h-12 items-center justify-between gap-3 border-b border-solid border-border text-[14px]"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{p.descricao}</span>
                <span className="text-[12px] text-text-muted">
                  {p.metodo === 'pix' ? 'Pix' : p.metodo === 'cartao' ? 'Cartão' : 'Recepção'} ·
                  pago em {formatarData(p.pagoEm!)}
                </span>
              </span>
              <span className="flex items-center gap-1.5 font-semibold tabular-nums">
                <CheckCirculo tamanho={16} className="text-success" />
                {formatarReais(p.centavos)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FolhaDoCartao({ aberta, aoFechar }: { aberta: boolean; aoFechar: () => void }) {
  const usar = useUsarCartao();
  const sessao = useSessao();
  const { mostrar } = useToast();
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : aoFechar())}
      titulo="CARTÃO RECORRENTE"
      descricao="A mensalidade passa a ser cobrada sozinha, todo mês, neste cartão."
      acoes={
        <Button type="submit" form="cartao-recorrente" bloco carregando={usar.isPending}>
          SALVAR CARTÃO
        </Button>
      }
    >
      <FormularioDeCartao
        id="cartao-recorrente"
        parcelas={1}
        nomePadrao={sessao.data?.nome}
        aoEnviar={async (cartao) => {
          try {
            const r = await usar.mutateAsync(cartao);
            mostrar({
              texto: `Pronto. A próxima cobrança vai no cartão final ${r.assinatura?.cartaoFinal ?? ''}.`,
              tom: 'sucesso',
            });
            aoFechar();
          } catch (e) {
            mostrar({ texto: textoDoErro(e), tom: 'erro' });
          }
        }}
      />
    </Sheet>
  );
}
