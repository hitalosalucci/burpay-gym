'use client';

import { useState } from 'react';
import { useQueryState, parseAsStringLiteral } from 'nuqs';
import { MESES_DO_PERIODO, type DadosCartao, type Periodo, type Plano } from '@burpay/contracts';
import { Banner, Button, Segmented, Skeleton, Carregando } from '@burpay/ui';
import { Check, Escudo } from '@burpay/ui/icones';
import { formatarData, formatarDiaCurto, formatarHora, formatarReais } from '@burpay/ui/formatos';
import { useConvite, useDescartarRascunho } from '@/data/cadastro/cadastro.hooks';
import { useMeuPlano, useVitrineDePlanos } from '@/data/planos/planos.hooks';
import { usePagarComCartao } from '@/data/pagamentos/pagamentos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { BlocoPix } from '../pagamento/bloco-pix';
import { FormularioDeCartao } from '../pagamento/formulario-de-cartao';
import { TelaDoPasso, useFluxoDoCadastro, usePrecisaDeConta } from './fluxo';

const NOME_DO_PERIODO: Record<Periodo, string> = {
  mensal: 'mensal',
  trimestral: 'trimestral',
  semestral: 'semestral',
  anual: 'anual',
};

/** Passo 7: cartão (recorrente ou parcelado) ou Pix. Depois, "Tudo pronto". */
export function Pagamento() {
  const temConta = usePrecisaDeConta();
  const fluxo = useFluxoDoCadastro();
  const vitrine = useVitrineDePlanos();
  const [etapa, setEtapa] = useQueryState(
    'etapa',
    parseAsStringLiteral(['pagar', 'pronto'] as const).withDefault('pagar'),
  );
  if (etapa === 'pronto' || fluxo.rascunho.plano?.tipo === 'recepcao') {
    return <Pronto />;
  }
  const escolha = fluxo.rascunho.plano;
  const plano =
    escolha?.tipo === 'app' ? vitrine.data?.find((p) => p.id === escolha.planoId) : undefined;
  return (
    <TelaDoPasso
      passo="pagamento"
      voltar="/cadastro/plano"
      carregando={!temConta || fluxo.carregando || vitrine.isPending}
    >
      {escolha?.tipo === 'app' && plano ? (
        <Pagar
          plano={plano}
          periodo={escolha.periodo}
          aoPagar={() => {
            void fluxo.salvarSemSeguir({ passo: 'pronto' });
            void setEtapa('pronto');
          }}
        />
      ) : (
        <Banner
          tom="atencao"
          titulo="Escolha o plano primeiro."
          acao={
            <Button
              variante="secundario"
              tamanho="pequeno"
              render={<LinkAcademia href="/cadastro/plano" />}
            >
              Escolher plano
            </Button>
          }
        />
      )}
    </TelaDoPasso>
  );
}

function Pagar({
  plano,
  periodo,
  aoPagar,
}: {
  plano: Plano;
  periodo: Periodo;
  aoPagar: () => void;
}) {
  const { data: sessao } = useSessao();
  const fluxo = useFluxoDoCadastro();
  const agora = useAgora();
  const cartao = usePagarComCartao();
  const [metodo, setMetodo] = useState<'cartao' | 'pix'>('cartao');
  const preco = plano.precos.find((p) => p.periodo === periodo)!;
  const meses = MESES_DO_PERIODO[periodo];
  const [parcelas] = useState(meses > 1 ? preco.parcelasMax : 1);
  const referencia = { tipo: 'assinatura' as const, planoId: plano.id, periodo };
  const mensal = periodo === 'mensal';

  async function pagarComCartao(dados: DadosCartao) {
    await cartao.mutateAsync({ referencia, cartao: dados });
    aoPagar();
  }

  return (
    <div className="flex flex-1 flex-col gap-3.5">
      <section
        aria-label="Resumo"
        className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface p-3.5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="m-0 font-display text-[22px] font-extrabold uppercase">
            {plano.nome} · {NOME_DO_PERIODO[periodo]}
          </h1>
          <LinkAcademia
            href="/cadastro/plano"
            className="text-[14px] font-semibold text-accent-ink"
          >
            Trocar
          </LinkAcademia>
        </div>
        <p className="m-0 font-display text-[40px] leading-none font-extrabold tabular-nums">
          {formatarReais(mensal ? preco.mensalCentavos : preco.totalCentavos)}{' '}
          <span className="font-body text-[15px] font-normal text-text-muted">
            {mensal ? 'por mês' : `a cada ${meses} meses`}
          </span>
        </p>
        <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
          {mensal
            ? `Cobrança hoje e todo dia ${Number(formatarData(agora).slice(0, 2))}. Cancele quando quiser.`
            : metodo === 'cartao'
              ? `Em até ${preco.parcelasMax}x de ${formatarReais(Math.round(preco.totalCentavos / preco.parcelasMax))} no cartão, sem juros.`
              : 'Pix à vista. Renova no fim do período.'}
        </p>
      </section>

      <Segmented
        rotulo="Forma de pagamento"
        valor={metodo}
        aoMudar={setMetodo}
        opcoes={[
          { valor: 'cartao', rotulo: mensal ? 'Cartão recorrente' : 'Cartão' },
          { valor: 'pix', rotulo: mensal ? 'Pix todo mês' : 'Pix à vista' },
        ]}
      />

      {metodo === 'cartao' ? (
        <FormularioDeCartao
          id="cartao"
          nomePadrao={fluxo.rascunho.conta?.nome ?? sessao?.nome}
          parcelas={parcelas}
          aoEnviar={pagarComCartao}
        />
      ) : (
        <BlocoPix
          referencia={referencia}
          nota={mensal ? 'Todo mês você recebe um novo Pix.' : undefined}
          aoPagar={aoPagar}
        />
      )}

      {cartao.isError ? (
        <Banner tom="perigo" anunciar>
          {textoDoErro(cartao.error)}
        </Banner>
      ) : null}

      <p className="m-0 flex items-start gap-2 text-[13px] leading-[1.4] text-text-muted">
        <Escudo tamanho={16} className="mt-px shrink-0" />
        Pagamento seguro pelo Mercado Pago.
      </p>

      {metodo === 'cartao' ? (
        <Button type="submit" form="cartao" bloco className="mt-auto" carregando={cartao.isPending}>
          {mensal ? 'ASSINAR' : 'PAGAR'} ·{' '}
          {formatarReais(mensal ? preco.mensalCentavos : preco.totalCentavos)}
        </Button>
      ) : null}
    </div>
  );
}

/** Tudo pronto: plano ativo (ou combinado na recepção) e a primeira aula, se já reservada. */
function Pronto() {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  const fluxo = useFluxoDoCadastro();
  const meu = useMeuPlano();
  const convite = useConvite(fluxo.rascunho.conviteCodigo ?? '');
  const descartar = useDescartarRascunho();
  const recepcao = fluxo.rascunho.plano?.tipo === 'recepcao';
  const aula = convite.data?.primeiraAula;
  const coach = aula?.coach.apelido;
  const modalidade = academia.modalidades.find((m) => m.id === aula?.modalidadeId)?.nome;
  const nome = (sessao?.apelido ?? fluxo.rascunho.conta?.nome.split(' ')[0] ?? '').toUpperCase();
  const a = meu.data?.assinatura;
  const ate = a?.proximoVencimento;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] px-5 pt-6 pb-7">
      <div className="flex flex-1 flex-col justify-center gap-[18px]">
        <div
          aria-hidden
          className="flex size-[120px] -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent"
        >
          <Check tamanho={64} espessura={3} />
        </div>
        <h1 className="m-0 font-display text-[64px] leading-[.88] font-extrabold">
          TUDO PRONTO,
          <br />
          {nome}
        </h1>
        {meu.isPending ? (
          <Carregando rotulo="Carregando o plano">
            <Skeleton className="h-12 w-full" />
          </Carregando>
        ) : (
          <p className="m-0 text-[17px] leading-[1.45] text-text-muted">
            {recepcao
              ? `Combine o plano na recepção da ${academia.marca.nomeCurto}. O check-in libera assim que o plano for ativado.`
              : `Plano ${meu.data?.plano?.nome ?? ''} ativo${ate ? ` até ${formatarData(`${ate}T12:00:00-03:00`)}/${ate.slice(0, 4)}` : ''}.${fluxo.rascunho.conta?.email ? ` Recibo enviado para ${fluxo.rascunho.conta.email}.` : ''}`}
          </p>
        )}
        {aula ? (
          <div className="flex items-center gap-3 rounded-card border border-solid border-border bg-surface px-3.5 py-3">
            <span className="font-display text-[32px] leading-none font-extrabold tabular-nums">
              {formatarHora(aula.inicio)}
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold">
                Primeira aula: {formatarDiaCurto(aula.inicio).toLowerCase()}{' '}
                {formatarData(aula.inicio)}
              </span>
              <span className="text-[13px] text-text-muted">
                {modalidade} · Coach {coach} · chegue 10 min antes
              </span>
            </span>
          </div>
        ) : null}
      </div>
      <Button
        bloco
        render={<LinkAcademia href="/cadastro/notificacoes" onClick={() => descartar.mutate()} />}
      >
        CONTINUAR
      </Button>
    </main>
  );
}
