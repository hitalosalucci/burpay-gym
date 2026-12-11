'use client';

import { useState } from 'react';
import type { MotivoDeCancelamento } from '@burpay/contracts';
import { Button, Carregando, EmptyState, OptionPills, Skeleton, useToast } from '@burpay/ui';
import { Cartao, CheckCirculo, Fechar } from '@burpay/ui/icones';
import { formatarData } from '@burpay/ui/formatos';
import {
  useCancelarRecorrencia,
  useMeuPlano,
  useReativarRecorrencia,
} from '@/data/planos/planos.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { ROTULO_DO_PERIODO, meioDia } from './apresentacao';

const MOTIVOS: { valor: MotivoDeCancelamento; rotulo: string }[] = [
  { valor: 'horarios', rotulo: 'Horários' },
  { valor: 'preco', rotulo: 'Preço' },
  { valor: 'mudanca', rotulo: 'Mudança' },
  { valor: 'lesao', rotulo: 'Lesão' },
  { valor: 'tempo', rotulo: 'Falta de tempo' },
  { valor: 'outro', rotulo: 'Outro' },
];

/** /plano/cancelar: cancelar a recorrência, sem multa e sem reembolso dos dias pagos. */
export function CancelarRecorrencia() {
  const { academia } = useAcademiaAtual();
  const meu = useMeuPlano();
  const cancelar = useCancelarRecorrencia();
  const reativar = useReativarRecorrencia();
  const { mostrar } = useToast();
  const [motivo, setMotivo] = useState<MotivoDeCancelamento | null>(null);
  const [faltaMotivo, setFaltaMotivo] = useState(false);
  const a = meu.data?.assinatura;
  const p = meu.data?.plano;
  const sobre = a && p ? `${p.nome} · ${ROTULO_DO_PERIODO[a.periodo]}` : 'SEU PLANO';

  if (meu.isPending) {
    return (
      <TelaInterna>
        <TopoDaTela voltar="/plano" rotuloVoltar="Voltar para o plano" titulo="Cancelar" />
        <Carregando rotulo="Carregando seu plano">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-48 w-full" />
        </Carregando>
      </TelaInterna>
    );
  }
  if (meu.isError) {
    return (
      <TelaInterna>
        <TopoDaTela voltar="/plano" rotuloVoltar="Voltar para o plano" titulo="Cancelar" />
        <ErroDaTela
          titulo="Não deu para abrir seu plano."
          erro={meu.error}
          refazer={() => void meu.refetch()}
        />
      </TelaInterna>
    );
  }

  if (a?.status === 'cancelada') {
    const ate = a.acessoAte ? formatarData(meioDia(a.acessoAte)) : 'o fim do período';
    return (
      <TelaInterna>
        <TopoDaTela
          voltar="/plano"
          rotuloVoltar="Voltar para o plano"
          sobre={sobre}
          titulo="Cancelada"
        />
        <h1 className="m-0 font-display text-[48px] leading-[.92] font-extrabold">
          RECORRÊNCIA
          <br />
          CANCELADA
        </h1>
        <section className="flex flex-col gap-1 rounded-card border border-solid border-border bg-surface p-4">
          <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
            VOCÊ TREINA ATÉ
          </span>
          <span className="font-display text-[56px] leading-none font-extrabold tabular-nums">
            {ate}
          </span>
          <span className="text-[14px] text-text-muted">
            Sem novas cobranças. Seus recordes ficam guardados.
          </span>
        </section>
        <p className="m-0 text-[15px] text-text-muted">Mudou de ideia? Reative até {ate}.</p>
        <div className="mt-auto flex flex-col gap-2">
          <Button
            bloco
            carregando={reativar.isPending}
            onClick={() =>
              reativar.mutate(undefined, {
                onSuccess: () => mostrar({ texto: 'Recorrência reativada.', tom: 'sucesso' }),
                onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
              })
            }
          >
            REATIVAR RECORRÊNCIA
          </Button>
          <Button bloco variante="fantasma" render={<LinkAcademia href="/conta" />}>
            Voltar para a conta
          </Button>
        </div>
      </TelaInterna>
    );
  }

  if (!a || a.status !== 'ativa' || a.metodo === 'manual') {
    return (
      <TelaInterna>
        <TopoDaTela voltar="/plano" rotuloVoltar="Voltar para o plano" titulo="Cancelar" />
        <EmptyState
          tamanho="tela"
          objeto="cadeado"
          titulo="Nada para cancelar no app"
          texto={
            a?.status === 'atrasada' || a?.status === 'bloqueada'
              ? 'Acerte a mensalidade primeiro. Depois você pode cancelar aqui.'
              : 'Seu plano é combinado na recepção. Fale com eles para encerrar.'
          }
          acao={<Button render={<LinkAcademia href="/plano" />}>VER MEU PLANO</Button>}
        />
      </TelaInterna>
    );
  }

  const ate = a.proximoVencimento ? formatarData(meioDia(a.proximoVencimento)) : '';
  const fatos = [
    {
      icone: <CheckCirculo tamanho={22} className="text-success" />,
      titulo: `Você treina até ${ate}`,
      texto: 'É o fim do período que você já pagou. A agenda continua liberada até lá.',
    },
    {
      icone: <Cartao tamanho={22} />,
      titulo: 'Sem cobrança nova',
      texto:
        a.metodo === 'cartao'
          ? `O cartão final ${a.cartaoFinal ?? ''} não é mais cobrado. Sem multa.`
          : 'Você não recebe mais o Pix da mensalidade. Sem multa.',
    },
    {
      icone: <Fechar tamanho={22} className="text-danger" />,
      titulo: 'Sem reembolso de dias',
      texto: `Os dias até ${ate} continuam seus, mas o valor pago não volta.`,
    },
  ];

  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/plano"
        rotuloVoltar="Voltar para o plano"
        sobre={sobre}
        titulo="Cancelar"
      />
      <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold">
        CANCELAR A
        <br />
        RECORRÊNCIA?
      </h1>
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {fatos.map((f) => (
          <li key={f.titulo} className="flex gap-3">
            <span className="pt-0.5">{f.icone}</span>
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">{f.titulo}</span>
              <span className="text-[14px] leading-[1.4] text-text-muted">{f.texto}</span>
            </span>
          </li>
        ))}
      </ul>
      <OptionPills
        rotulo={`O que pesou? Só a ${academia.marca.nomeCurto} vê.`}
        valor={motivo}
        aoMudar={(v) => {
          setMotivo(v);
          setFaltaMotivo(false);
        }}
        opcoes={MOTIVOS}
        erro={faltaMotivo ? 'Escolha um motivo para continuar.' : undefined}
      />
      <div className="mt-auto flex flex-col gap-2">
        <Button bloco render={<LinkAcademia href="/" />}>
          CONTINUAR TREINANDO
        </Button>
        <Button
          bloco
          variante="fantasma"
          className="text-danger"
          carregando={cancelar.isPending}
          onClick={() => {
            if (!motivo) {
              setFaltaMotivo(true);
              return;
            }
            cancelar.mutate(motivo, {
              onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
            });
          }}
        >
          Cancelar recorrência
        </Button>
      </div>
    </TelaInterna>
  );
}
