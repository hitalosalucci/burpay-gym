'use client';

import { Banner, Carregando, Skeleton } from '@burpay/ui';
import { formatarCelular, formatarDataCompleta } from '@burpay/ui/formatos';
import { useDadosDaConta } from '@/data/conta/conta.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { meioDia } from '../plano/apresentacao';

/** /account/details: dados da conta, só leitura. Mudanças passam pela recepção na v1. */
export function MeusDados() {
  const { academia } = useAcademiaAtual();
  const dados = useDadosDaConta();
  return (
    <TelaInterna>
      <TopoDaTela voltar="/account" rotuloVoltar="Voltar para a conta" titulo="Meus dados" />
      {dados.isPending ? (
        <Carregando rotulo="Carregando seus dados">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Carregando>
      ) : dados.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir seus dados."
          erro={dados.error}
          refazer={() => void dados.refetch()}
        />
      ) : (
        <>
          <dl className="m-0 flex flex-col">
            {[
              ['Nome', dados.data.nome],
              ['E-mail', dados.data.email],
              ['Celular', formatarCelular(dados.data.celular)],
              ['Aluno desde', formatarDataCompleta(meioDia(dados.data.desde))],
            ].map(([r, v]) => (
              <div
                key={r}
                className="flex flex-col gap-0.5 border-b border-solid border-border py-3"
              >
                <dt className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
                  {r}
                </dt>
                <dd className="m-0 text-[16px] break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <Banner tom="info" titulo="Precisa mudar algo?">
            Peça na recepção da {academia.marca.nomeCurto}. Eles atualizam na hora.
          </Banner>
        </>
      )}
    </TelaInterna>
  );
}
