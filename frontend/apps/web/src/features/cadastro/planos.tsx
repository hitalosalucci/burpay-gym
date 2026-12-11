'use client';

import { useState } from 'react';
import type { Periodo, Plano } from '@burpay/contracts';
import { MESES_DO_PERIODO } from '@burpay/contracts';
import { Banner, Button, EmptyState, RadioCards, Segmented } from '@burpay/ui';
import { Info } from '@burpay/ui/icones';
import { formatarPreco, formatarReais } from '@burpay/ui/formatos';
import { useConvite } from '@/data/cadastro/cadastro.hooks';
import { useCombinarNaRecepcao, useVitrineDePlanos } from '@/data/planos/planos.hooks';
import { textoDoErro } from '@/lib/erros';
import { TelaDoPasso, TituloDoPasso, useFluxoDoCadastro, usePrecisaDeConta } from './fluxo';

const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: 'mensal', rotulo: 'Mensal' },
  { valor: 'trimestral', rotulo: 'Trimestral' },
  { valor: 'semestral', rotulo: 'Semestral' },
  { valor: 'anual', rotulo: 'Anual' },
];
const RECEPCAO = 'recepcao';

function precoNoPeriodo(plano: Plano, periodo: Periodo) {
  return plano.precos.find((p) => p.periodo === periodo);
}

/** Desconto do período sobre o mensal, em %. */
function desconto(planos: Plano[], periodo: Periodo): number {
  const p = planos[0];
  const base = p && precoNoPeriodo(p, 'mensal');
  const no = p && precoNoPeriodo(p, periodo);
  if (!base || !no) return 0;
  return Math.round((1 - no.mensalCentavos / base.mensalCentavos) * 100);
}

/** Passo 6: período e plano. "Combinar na recepção" para quem prefere pagar no balcão (PRD). */
export function Planos() {
  const temConta = usePrecisaDeConta();
  const fluxo = useFluxoDoCadastro();
  const vitrine = useVitrineDePlanos();
  const convite = useConvite(fluxo.rascunho.conviteCodigo ?? '');
  const carregando =
    !temConta ||
    fluxo.carregando ||
    vitrine.isPending ||
    (!!fluxo.rascunho.conviteCodigo && convite.isPending);
  return (
    <TelaDoPasso passo="plano" voltar="/sign-up/health" carregando={carregando}>
      {vitrine.isError ? (
        <Banner
          tom="perigo"
          titulo="Não deu para abrir os planos."
          acao={
            <Button variante="secundario" tamanho="pequeno" onClick={() => vitrine.refetch()}>
              Tentar de novo
            </Button>
          }
        >
          {textoDoErro(vitrine.error)}
        </Banner>
      ) : vitrine.data ? (
        <EscolherPlano planos={vitrine.data} doBox={convite.data?.convite.plano ?? null} />
      ) : null}
    </TelaDoPasso>
  );
}

function EscolherPlano({
  planos,
  doBox,
}: {
  planos: Plano[];
  doBox: { planoId: string; periodo: Periodo } | null;
}) {
  const fluxo = useFluxoDoCadastro();
  const recepcao = useCombinarNaRecepcao();
  const anterior = fluxo.rascunho.plano;
  const [periodo, setPeriodo] = useState<Periodo>(
    doBox?.periodo ?? (anterior?.tipo === 'app' ? anterior.periodo : 'mensal'),
  );
  const [escolha, setEscolha] = useState<string>(
    doBox?.planoId ??
      (anterior?.tipo === 'recepcao'
        ? RECEPCAO
        : anterior?.tipo === 'app'
          ? anterior.planoId
          : (planos[1]?.id ?? planos[0]?.id ?? RECEPCAO)),
  );
  const visiveis = doBox ? planos.filter((p) => p.id === doBox.planoId) : planos;
  const plano = planos.find((p) => p.id === escolha);
  const preco = plano && precoNoPeriodo(plano, periodo);
  const meses = MESES_DO_PERIODO[periodo];
  const off = desconto(planos, periodo);

  async function continuar() {
    if (escolha === RECEPCAO) {
      await recepcao.mutateAsync();
      await fluxo.seguir({ plano: { tipo: 'recepcao' } }, 'pronto');
      return;
    }
    await fluxo.seguir({ plano: { tipo: 'app', planoId: escolha, periodo } }, 'pagamento');
  }

  if (!planos.length) {
    return (
      <EmptyState
        tamanho="tela"
        objeto="anilha"
        titulo="Planos no balcão"
        texto="Esta academia vende os planos na recepção."
        acao={
          <Button onClick={() => void continuar()} carregando={recepcao.isPending}>
            COMBINAR NA RECEPÇÃO
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3.5">
      <TituloDoPasso linhas={['Quantas vezes', 'por semana?']} />
      {doBox ? (
        <Banner tom="info" icone={Info}>
          O box já definiu seu plano. Dá para trocar depois, em Conta.
        </Banner>
      ) : (
        <div className="flex flex-col gap-2">
          <Segmented rotulo="Período" opcoes={PERIODOS} valor={periodo} aoMudar={setPeriodo} />
          <p className="m-0 text-[13px] text-text-muted" aria-live="polite">
            {off
              ? `Pagando ${periodo === 'anual' ? 'por ano' : periodo === 'mensal' ? 'por mês' : `a cada ${meses} meses`}, você economiza ${off}%.`
              : 'Sem fidelidade: cancele quando quiser.'}
          </p>
        </div>
      )}
      <RadioCards
        rotulo="Planos"
        valor={escolha}
        aoMudar={setEscolha}
        opcoes={[
          ...visiveis.map((p) => {
            const pr = precoNoPeriodo(p, periodo);
            return {
              valor: p.id,
              titulo: p.nome,
              descricao: p.descricao,
              lado: pr ? (
                <span className="flex flex-col items-end">
                  <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
                    {formatarPreco(pr.mensalCentavos)}
                  </span>
                  <span className="text-[12px] text-text-muted">por mês</span>
                </span>
              ) : null,
              rodape:
                pr && meses > 1
                  ? `${formatarReais(pr.totalCentavos)} a cada ${meses} meses · até ${pr.parcelasMax}x no cartão`
                  : 'Cartão ou Pix, todo mês.',
            };
          }),
          ...(doBox
            ? []
            : [
                {
                  valor: RECEPCAO,
                  titulo: 'Combinar na recepção',
                  descricao: 'Você escolhe e paga no balcão. O check-in libera depois.',
                },
              ]),
        ]}
      />
      <p className="m-0 flex items-start gap-2 text-[13px] leading-[1.4] text-text-muted">
        <Info tamanho={16} className="mt-px shrink-0" />
        Dá para mudar de plano quando quiser.
      </p>
      {recepcao.isError ? (
        <Banner tom="perigo" anunciar>
          {textoDoErro(recepcao.error)}
        </Banner>
      ) : null}
      <Button
        bloco
        className="mt-auto"
        onClick={() => void continuar()}
        carregando={fluxo.salvando || recepcao.isPending}
      >
        {escolha === RECEPCAO || !preco
          ? 'COMBINAR NA RECEPÇÃO'
          : `CONTINUAR · ${formatarPreco(preco.mensalCentavos)}/MÊS`}
      </Button>
    </div>
  );
}
