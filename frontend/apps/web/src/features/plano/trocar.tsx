'use client';

import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import type { MeuPlano, Plano } from '@burpay/contracts';
import { cicloDaAssinatura, planosParaSubir, trocaProporcional } from '@burpay/contracts/regras';
import { Button, Carregando, EmptyState, RadioCards, Skeleton, cn, useToast } from '@burpay/ui';
import { Check, Info } from '@burpay/ui/icones';
import { formatarData, formatarReais } from '@burpay/ui/formatos';
import { useMeuPlano, useSubirNoCartao, useVitrineDePlanos } from '@/data/planos/planos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { BlocoPix } from '../pagamento/bloco-pix';
import { meioDia, textoDoLimite } from './apresentacao';

interface Feito {
  nome: string;
  centavos: number;
  limite: string;
  forma: string;
}

/** /plano/trocar: subir de plano pagando hoje só a diferença proporcional. */
export function TrocarDePlano() {
  const meu = useMeuPlano();
  const vitrine = useVitrineDePlanos();
  const [feito, setFeito] = useState<Feito | null>(null);
  const atual = meu.data?.plano;
  const sobre = atual ? `HOJE VOCÊ TEM ${atual.nome.toUpperCase()}` : 'SEU PLANO';

  if (feito) return <Pronto feito={feito} />;

  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/plano"
        rotuloVoltar="Voltar para o plano"
        sobre={sobre}
        titulo="Subir de plano"
      />
      {meu.isPending || vitrine.isPending ? (
        <Carregando rotulo="Carregando os planos">
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-40 w-full rounded-card" />
        </Carregando>
      ) : meu.isError || vitrine.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os planos."
          erro={meu.error ?? vitrine.error}
          refazer={() => {
            void meu.refetch();
            void vitrine.refetch();
          }}
        />
      ) : !meu.data.assinatura || !atual ? (
        <EmptyState
          tamanho="tela"
          objeto="cadeado"
          titulo="Você está sem plano"
          texto="Escolha um plano para começar."
          acao={<Button render={<LinkAcademia href="/cadastro/plano" />}>ESCOLHER PLANO</Button>}
        />
      ) : meu.data.assinatura.status !== 'ativa' ? (
        <EmptyState
          tamanho="tela"
          objeto="cadeado"
          titulo={
            meu.data.assinatura.status === 'cancelada'
              ? 'Reative a recorrência antes de trocar'
              : 'Acerte a mensalidade antes de trocar'
          }
          texto="A troca vale para planos em dia."
          acao={<Button render={<LinkAcademia href="/plano" />}>VER MEU PLANO</Button>}
        />
      ) : (
        <Escolha meu={meu.data} vitrine={vitrine.data} aoTerminar={setFeito} />
      )}
    </TelaInterna>
  );
}

function Escolha({
  meu,
  vitrine,
  aoTerminar,
}: {
  meu: MeuPlano;
  vitrine: Plano[];
  aoTerminar: (f: Feito) => void;
}) {
  const a = meu.assinatura!;
  const atual = meu.plano!;
  const agora = useAgora();
  const subir = useSubirNoCartao();
  const { mostrar } = useToast();
  const opcoes = planosParaSubir(vitrine, atual, a.periodo);
  const [para, setPara] = useQueryState('para', parseAsString);
  const [pix, setPix] = useState(false);
  const escolhido = opcoes.find((p) => p.id === para) ?? opcoes[0];
  const ciclo = cicloDaAssinatura(a);
  const preco = (p: Plano) => p.precos.find((x) => x.periodo === a.periodo)!;

  if (!escolhido || !ciclo) {
    return (
      <EmptyState
        tamanho="tela"
        objeto="anilha"
        titulo="Você já está no maior plano"
        texto="Para trocar por um menor, fale com a recepção. A troca vale na renovação."
        acao={<Button render={<LinkAcademia href="/agenda" />}>MARCAR AULA</Button>}
      />
    );
  }

  const t = trocaProporcional({
    atualCentavos: preco(atual).totalCentavos,
    novoCentavos: preco(escolhido).totalCentavos,
    ciclo,
    agora,
  });
  const passados = t.diasDoCiclo - t.diasRestantes;
  const feito = (forma: string): Feito => ({
    nome: escolhido.nome,
    centavos: t.hojeCentavos,
    limite: textoDoLimite(escolhido.limite).toLowerCase(),
    forma,
  });

  async function pagarNoCartao() {
    try {
      await subir.mutateAsync(escolhido!.id);
      aoTerminar(feito(`no cartão final ${a.cartaoFinal ?? ''}`));
    } catch (e) {
      mostrar({ texto: textoDoErro(e), tom: 'erro' });
    }
  }

  return (
    <>
      <RadioCards
        rotulo="Novo plano"
        valor={escolhido.id}
        aoMudar={(v) => {
          setPix(false);
          void setPara(v);
        }}
        opcoes={opcoes.map((p) => ({
          valor: p.id,
          titulo: p.nome,
          descricao: p.descricao,
          lado: (
            <span className="font-display text-[24px] leading-none font-extrabold tabular-nums">
              {formatarReais(preco(p).totalCentavos)}
            </span>
          ),
        }))}
      />

      <section
        aria-label="Cálculo"
        className="flex flex-col gap-3 rounded-card border border-solid border-border bg-surface p-4"
      >
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
          QUANTO VOCÊ PAGA HOJE
        </span>
        <div aria-hidden className="flex flex-col gap-1.5">
          <div className="flex gap-[2px]">
            {Array.from({ length: t.diasDoCiclo }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'h-5 flex-1 rounded-[2px]',
                  i < passados ? 'bg-surface-raised' : 'bg-accent',
                )}
              />
            ))}
          </div>
          <div className="flex justify-between text-[12px] text-text-muted">
            <span>{formatarData(meioDia(ciclo.inicio))}</span>
            <span className="font-semibold text-text">hoje, {formatarData(agora)}</span>
            <span>{formatarData(meioDia(ciclo.fim))}</span>
          </div>
        </div>
        <dl className="m-0 flex flex-col gap-1.5 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-text-muted">Diferença por mês</dt>
            <dd className="m-0 font-semibold tabular-nums">{formatarReais(t.diferencaCentavos)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-text-muted">Até a renovação</dt>
            <dd className="m-0 font-semibold">{t.diasRestantes} dias</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-solid border-border pt-2">
            <dt className="font-semibold">Hoje</dt>
            <dd className="m-0 font-display text-[32px] leading-none font-extrabold tabular-nums">
              {formatarReais(t.hojeCentavos)}
            </dd>
          </div>
        </dl>
        <span className="text-[13px] leading-[1.45] text-text-muted">
          A partir de {formatarData(meioDia(a.proximoVencimento!))}:{' '}
          {formatarReais(preco(escolhido).totalCentavos)} por mês. O novo limite vale assim que o
          pagamento cair.
        </span>
      </section>
      <p className="m-0 flex items-center gap-2 text-[13px] text-text-muted">
        <Info tamanho={16} />
        Para um plano menor, a troca vale na renovação.
      </p>

      {pix ? (
        <BlocoPix
          referencia={{ tipo: 'troca', planoId: escolhido.id }}
          nota="O novo limite vale assim que o Pix cair."
          aoPagar={() => aoTerminar(feito('no Pix'))}
        />
      ) : (
        <div className="mt-auto flex flex-col gap-2">
          {a.metodo === 'cartao' ? (
            <Button bloco carregando={subir.isPending} onClick={() => void pagarNoCartao()}>
              SUBIR E PAGAR {formatarReais(t.hojeCentavos)}
            </Button>
          ) : null}
          <Button
            bloco
            variante={a.metodo === 'cartao' ? 'fantasma' : 'primario'}
            onClick={() => setPix(true)}
          >
            {a.metodo === 'cartao'
              ? 'Pagar com Pix'
              : `PAGAR ${formatarReais(t.hojeCentavos)} NO PIX`}
          </Button>
        </div>
      )}
    </>
  );
}

function Pronto({ feito }: { feito: Feito }) {
  return (
    <TelaInterna>
      <div className="flex flex-1 flex-col justify-center gap-4">
        <span className="flex size-[88px] -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent">
          <Check tamanho={48} espessura={3} />
        </span>
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold uppercase">
          Agora é
          <br />
          {feito.nome}
        </h1>
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          Pago {formatarReais(feito.centavos)} {feito.forma}. Aulas agora: {feito.limite}.
        </p>
      </div>
      <Button bloco render={<LinkAcademia href="/agenda" />}>
        MARCAR AULA
      </Button>
      <Button bloco variante="fantasma" render={<LinkAcademia href="/plano" />}>
        Ver meu plano
      </Button>
    </TelaInterna>
  );
}
