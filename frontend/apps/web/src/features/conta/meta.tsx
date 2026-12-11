'use client';

import { useState } from 'react';
import { metaPermitida } from '@burpay/contracts/regras';
import { Banner, Button, Carregando, Skeleton, useToast } from '@burpay/ui';
import { useSemana } from '@/data/agenda/agenda.hooks';
import { useSalvarMeta } from '@/data/cadastro/cadastro.hooks';
import { useMeuPlano } from '@/data/planos/planos.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { useRouter } from 'next/navigation';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { META_MAX, META_MIN, QuadroDaMeta } from '../cadastro/meta';

/** /account/goal: meta semanal, nunca acima do limite do plano. */
export function MetaSemanal() {
  const semana = useSemana();
  const meu = useMeuPlano();
  return (
    <TelaInterna>
      <TopoDaTela voltar="/account" rotuloVoltar="Voltar para a conta" titulo="Meta semanal" />
      {semana.isPending || meu.isPending ? (
        <Carregando rotulo="Carregando sua meta">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-40 w-full rounded-card" />
        </Carregando>
      ) : semana.isError || meu.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir sua meta."
          erro={semana.error ?? meu.error}
          refazer={() => {
            void semana.refetch();
            void meu.refetch();
          }}
        />
      ) : (
        <Editar inicial={semana.data.meta} />
      )}
    </TelaInterna>
  );
}

function Editar({ inicial }: { inicial: number }) {
  const { academia } = useAcademiaAtual();
  const meu = useMeuPlano();
  const salvar = useSalvarMeta();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const limite = meu.data?.plano?.limite ?? null;
  const minimo = Math.max(META_MIN, academia.regras.metaMinimaSemanal);
  const maximo = Math.max(minimo, metaPermitida(META_MAX, limite));
  const [meta, setMeta] = useState(Math.min(maximo, Math.max(minimo, inicial)));

  return (
    <div className="flex flex-1 flex-col gap-5">
      <h1 className="m-0 font-display text-[36px] leading-[.95] font-extrabold uppercase">
        Quantos dias por semana você quer treinar?
      </h1>
      <QuadroDaMeta meta={meta} min={minimo} max={maximo} aoMudar={setMeta} />
      {limite?.tipo === 'semana' ? (
        <Banner tom="info" titulo={`Seu plano vai até ${limite.aulas} por semana.`}>
          Para treinar mais,{' '}
          <LinkAcademia href="/plan/change" className="font-semibold text-accent-ink">
            suba de plano
          </LinkAcademia>
          .
        </Banner>
      ) : null}
      <Button
        bloco
        className="mt-auto"
        carregando={salvar.isPending}
        onClick={() =>
          salvar.mutate(meta, {
            onSuccess: () => {
              mostrar({ texto: `Meta salva: ${meta} treinos por semana.`, tom: 'sucesso' });
              router.push(rota('/account'));
            },
            onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
          })
        }
      >
        SALVAR META
      </Button>
    </div>
  );
}
