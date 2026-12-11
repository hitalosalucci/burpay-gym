'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { z } from 'zod';
import { ContaNova } from '@burpay/contracts';
import { Banner, Button, Field, OtpField, useToast } from '@burpay/ui';
import { formatarCelular } from '@burpay/ui/formatos';
import { useAplicarConvite, useConvite } from '@/data/cadastro/cadastro.hooks';
import { useCriarConta, usePedirCodigo, useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { codigoDoErro, textoDoErro } from '@/lib/erros';
import { TelaDoPasso, TituloDoPasso, rotaDoPasso, useFluxoDoCadastro } from './fluxo';

type Entrada = z.input<typeof ContaNova>;

/** Passos 1 e 2: criar a conta e confirmar o celular com o código. */
export function Conta() {
  const { academia } = useAcademiaAtual();
  const fluxo = useFluxoDoCadastro();
  const [etapa, setEtapa] = useQueryState(
    'step',
    literalNaUrl(['conta', 'codigo'] as const).withDefault('conta'),
  );
  const convite = useConvite(fluxo.rascunho.conviteCodigo ?? '');
  const { data: sessao } = useSessao();
  const router = useRouter();
  const rota = useRotaDaAcademia();

  // Já tem conta e o cadastro está mais à frente: retoma de onde parou.
  useEffect(() => {
    const p = fluxo.rascunho.passo;
    if (sessao && !fluxo.carregando && p !== 'conta' && p !== 'codigo') {
      router.replace(rota(rotaDoPasso(p)));
    }
  }, [sessao, fluxo.carregando, fluxo.rascunho.passo, router, rota]);

  const conta = fluxo.rascunho.conta;
  if (etapa === 'codigo' && conta) {
    return <Codigo conta={conta} voltar={() => void setEtapa(null)} />;
  }

  const c = convite.data?.convite;
  const padrao: Entrada = conta ?? {
    nome: c?.nome ?? '',
    celular: c ? formatarCelular(c.celular) : '',
    email: c?.email ?? '',
  };
  const carregando = fluxo.carregando || (!!fluxo.rascunho.conviteCodigo && convite.isPending);

  return (
    <TelaDoPasso
      passo="conta"
      voltar={c ? `/invite/${c.codigo}` : '/sign-in'}
      carregando={carregando}
    >
      <FormularioDaConta
        key={JSON.stringify(padrao)}
        padrao={padrao}
        nomeCurto={academia.marca.nomeCurto}
        aoEnviar={async (dados) => {
          await fluxo.salvarSemSeguir({ conta: dados, passo: 'codigo' });
          await setEtapa('codigo');
        }}
      />
    </TelaDoPasso>
  );
}

function FormularioDaConta({
  padrao,
  nomeCurto,
  aoEnviar,
}: {
  padrao: Entrada;
  nomeCurto: string;
  aoEnviar: (c: ContaNova) => Promise<void>;
}) {
  const pedir = usePedirCodigo();
  const form = useForm<Entrada, unknown, ContaNova>({
    resolver: zodResolver(ContaNova),
    defaultValues: padrao,
  });
  const { errors, isSubmitting } = form.formState;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (dados) => {
        try {
          await pedir.mutateAsync(dados.celular);
          await aoEnviar(dados);
        } catch {
          // o erro aparece no banner
        }
      })}
      className="flex flex-1 flex-col gap-[18px]"
    >
      <TituloDoPasso linhas={['Crie sua', 'conta']} />
      <p className="m-0 text-[16px] leading-[1.45] text-text-muted">Sua conta na {nomeCurto}.</p>
      <Field
        rotulo="Nome completo"
        autoComplete="name"
        erro={errors.nome?.message}
        {...form.register('nome')}
      />
      <Field
        rotulo="Celular"
        autoComplete="tel"
        inputMode="tel"
        placeholder="(11) 98765-4321"
        ajuda="Para entrar e receber lembretes."
        erro={errors.celular?.message}
        {...form.register('celular')}
      />
      <Field
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        ajuda="Para os recibos."
        erro={errors.email?.message}
        {...form.register('email')}
      />
      {pedir.isError ? (
        <Banner tom="perigo" anunciar>
          {textoDoErro(pedir.error)}
        </Banner>
      ) : null}
      <Button type="submit" bloco className="mt-auto" carregando={isSubmitting}>
        CONTINUAR
      </Button>
      <p className="m-0 text-center text-[14px] text-text-muted">
        Já tem conta?{' '}
        <LinkAcademia href="/sign-in" className="font-semibold text-accent-ink">
          Entrar
        </LinkAcademia>
      </p>
    </form>
  );
}

function Codigo({ conta, voltar }: { conta: ContaNova; voltar: () => void }) {
  const fluxo = useFluxoDoCadastro();
  const criar = useCriarConta();
  const aplicar = useAplicarConvite();
  const pedir = usePedirCodigo();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const [codigo, setCodigo] = useState('');
  const faltam = 6 - codigo.length;

  async function confirmar(valor = codigo) {
    if (valor.length < 6 || criar.isPending) return;
    try {
      const sessao = await criar.mutateAsync({ conta, codigo: valor });
      const conviteCodigo = fluxo.rascunho.conviteCodigo;
      if (conviteCodigo)
        await aplicar.mutateAsync({ codigo: conviteCodigo, contaId: sessao.contaId });
      await fluxo.salvarSemSeguir({ celularConfirmado: true, passo: 'dados' });
      // Recarrega: o servidor passa a ler a sessão nova.
      window.location.assign(rota(rotaDoPasso('dados')));
    } catch {
      setCodigo('');
    }
  }

  const jaTemConta = codigoDoErro(criar.error) === 'CELULAR_JA_CADASTRADO';

  return (
    <TelaDoPasso passo="codigo" voltar="/sign-up/account">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void confirmar();
        }}
        className="flex flex-1 flex-col gap-[18px]"
      >
        <TituloDoPasso linhas={['Confirme seu', 'celular']} />
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          Digite os 6 números que mandamos para{' '}
          <strong className="font-semibold text-text">{formatarCelular(conta.celular)}</strong>.{' '}
          <button
            type="button"
            onClick={voltar}
            className="cursor-pointer border-0 bg-transparent p-0 font-body text-[16px] font-semibold text-accent-ink"
          >
            Trocar
          </button>
        </p>
        <OtpField
          rotulo="Código"
          value={codigo}
          onValueChange={setCodigo}
          aoCompletar={(v) => void confirmar(v)}
          erro={criar.isError && !jaTemConta ? textoDoErro(criar.error) : undefined}
          focoInicial
        />
        <p className="m-0 text-[14px] text-text-muted">
          Não chegou?{' '}
          <button
            type="button"
            onClick={async () => {
              await pedir.mutateAsync(conta.celular);
              mostrar({ texto: 'Código enviado por WhatsApp.' });
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-body text-[14px] font-semibold text-accent-ink underline"
          >
            Reenviar por WhatsApp
          </button>
        </p>
        {jaTemConta ? (
          <Banner
            tom="atencao"
            anunciar
            titulo="Esse celular já tem conta aqui."
            acao={
              <Button
                variante="secundario"
                tamanho="pequeno"
                render={<LinkAcademia href="/sign-in" />}
              >
                Entrar com ele
              </Button>
            }
          />
        ) : null}
        <Button
          type="submit"
          bloco
          className="mt-auto"
          disabled={faltam > 0}
          carregando={criar.isPending || aplicar.isPending}
        >
          {faltam > 0 ? `FALTAM ${faltam} ${faltam === 1 ? 'NÚMERO' : 'NÚMEROS'}` : 'CONFIRMAR'}
        </Button>
      </form>
    </TelaDoPasso>
  );
}
