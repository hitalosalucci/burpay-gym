'use client';

import { useRouter } from 'next/navigation';
import { Banner, Button, Carregando, EmptyState, Skeleton } from '@burpay/ui';
import { CheckCirculo, Info } from '@burpay/ui/icones';
import {
  formatarCelular,
  formatarData,
  formatarDiaCurto,
  formatarHora,
  formatarPreco,
} from '@burpay/ui/formatos';
import { useConvite, useSalvarRascunho, RASCUNHO_VAZIO } from '@/data/cadastro/cadastro.hooks';
import { usePedirCodigo, useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { CabecalhoDaAcademia } from '../acesso/cabecalho';
import { rotaDoPasso } from './fluxo';

const PAPEL = { recepcao: 'da recepção', professor: 'coach', dono: 'do box' } as const;
const PERIODO = {
  mensal: 'mensal',
  trimestral: 'trimestral',
  semestral: 'semestral',
  anual: 'anual',
} as const;

/** Convite da equipe: dados prontos; o aluno confere e segue para confirmar o celular. */
export function Convite({ codigo }: { codigo: string }) {
  const { academia } = useAcademiaAtual();
  const q = useConvite(codigo);
  const { data: sessao } = useSessao();
  const salvar = useSalvarRascunho();
  const pedir = usePedirCodigo();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const modalidade = (id: string) => academia.modalidades.find((m) => m.id === id)?.nome ?? '';

  if (q.isPending) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-7">
        <CabecalhoDaAcademia />
        <Carregando rotulo="Abrindo o convite" className="gap-4 pt-3">
          <Skeleton className="h-28 w-4/5" />
          <Skeleton className="h-60 w-full" />
        </Carregando>
      </main>
    );
  }

  if (q.isError || !q.data || q.data.expirado) {
    const vencido = q.data?.expirado;
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-7">
        <CabecalhoDaAcademia />
        <EmptyState
          tamanho="tela"
          nivel="h1"
          objeto={q.isError ? 'sem-sinal' : 'cone'}
          titulo={
            q.isError
              ? 'Não deu para abrir'
              : vencido
                ? 'Convite vencido'
                : 'Convite não encontrado'
          }
          texto={
            q.isError
              ? textoDoErro(q.error)
              : `Peça um novo link para a ${academia.marca.nomeCurto} ou crie sua conta por aqui.`
          }
          acao={
            q.isError ? (
              <Button onClick={() => q.refetch()}>TENTAR DE NOVO</Button>
            ) : (
              <Button render={<LinkAcademia href="/sign-up/account" />}>CRIAR CONTA</Button>
            )
          }
        />
      </main>
    );
  }

  const { convite, plano, primeiraAula } = q.data;
  const preco = plano?.precos.find((p) => p.periodo === convite.plano?.periodo);
  const primeiroNome = convite.nome.split(' ')[0] ?? convite.nome;
  const linhas = [
    { k: 'Nome', v: convite.nome, nota: '' },
    { k: 'Celular', v: formatarCelular(convite.celular), nota: 'vamos confirmar' },
    ...(plano && convite.plano && preco
      ? [
          {
            k: 'Plano',
            v: `${plano.nome} · ${PERIODO[convite.plano.periodo]} · ${formatarPreco(preco.mensalCentavos)}`,
            nota: 'definido pelo box',
          },
        ]
      : []),
    ...(primeiraAula
      ? [
          {
            k: 'Primeira aula',
            v: `${formatarDiaCurto(primeiraAula.inicio)
              .toLowerCase()
              .replace(/^./, (c) =>
                c.toUpperCase(),
              )} ${formatarData(primeiraAula.inicio)} · ${formatarHora(primeiraAula.inicio)} · ${modalidade(primeiraAula.modalidadeId)}`,
            nota: 'já reservada',
          },
        ]
      : []),
  ];

  async function aceitar(editar: boolean) {
    const conta = convite.email
      ? { nome: convite.nome, celular: convite.celular, email: convite.email }
      : null;
    const direto = !editar && conta !== null;
    if (direto) await pedir.mutateAsync(convite.celular);
    await salvar.mutateAsync({
      ...RASCUNHO_VAZIO,
      conviteCodigo: convite.codigo,
      conta,
      passo: direto ? 'codigo' : 'conta',
      plano: convite.plano ? { tipo: 'app', ...convite.plano } : null,
    });
    router.push(rota(rotaDoPasso(direto ? 'codigo' : 'conta')));
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] px-5 pt-6 pb-7">
      <CabecalhoDaAcademia />
      {sessao ? (
        <Banner
          tom="info"
          titulo="Você já entrou nesta conta."
          acao={
            <Button variante="secundario" tamanho="pequeno" render={<LinkAcademia href="/" />}>
              Ir para o início
            </Button>
          }
        >
          O convite é para quem ainda não tem conta aqui.
        </Banner>
      ) : null}
      <div className="flex flex-col gap-2 pt-3">
        <p className="m-0 text-[12px] font-semibold tracking-[1px] text-accent-ink uppercase">
          Convite · válido até {formatarData(`${convite.validoAte}T12:00:00-03:00`)}
        </p>
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold uppercase">
          {primeiroNome}, sua vaga
          <br />
          está guardada
        </h1>
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          {convite.convidadoPor.papel === 'professor' ? 'O' : 'A'} {convite.convidadoPor.apelido},{' '}
          {PAPEL[convite.convidadoPor.papel]}, já preencheu o que você contou no balcão. Confira e
          siga.
        </p>
      </div>

      <section
        aria-label="Dados do convite"
        className="flex flex-col rounded-card border border-solid border-border bg-surface"
      >
        {linhas.map((l, i) => (
          <div
            key={l.k}
            className={`flex items-center gap-3 px-3.5 py-3 ${i ? 'border-0 border-t border-solid border-border' : ''}`}
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCirculo tamanho={16} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
                {l.k}
              </span>
              <span className="text-[16px] font-semibold">{l.v}</span>
            </span>
            {l.nota ? (
              <span className="max-w-24 text-right text-[12px] text-text-muted">{l.nota}</span>
            ) : null}
          </div>
        ))}
      </section>

      <Banner tom="info" icone={Info}>
        Falta pouco: confirmar o celular{convite.email ? '' : ', seu e-mail'}, saúde e pagamento.
      </Banner>
      {pedir.isError || salvar.isError ? (
        <Banner tom="perigo" anunciar>
          {textoDoErro(pedir.error ?? salvar.error)}
        </Banner>
      ) : null}

      <div className="mt-auto flex flex-col gap-2">
        <Button
          bloco
          carregando={pedir.isPending || salvar.isPending}
          disabled={!!sessao}
          onClick={() => void aceitar(false)}
        >
          ACEITAR E CONTINUAR
        </Button>
        <Button variante="fantasma" bloco disabled={!!sessao} onClick={() => void aceitar(true)}>
          Algum dado está errado
        </Button>
      </div>
    </main>
  );
}
