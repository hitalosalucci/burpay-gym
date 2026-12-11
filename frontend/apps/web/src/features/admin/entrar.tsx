'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Banner, Button, Field, OtpField } from '@burpay/ui';
import { SemSinal } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { useConfirmarCodigo, usePedirCodigo } from '@/data/sessao/sessao.hooks';
import { textoDoErro } from '@/lib/erros';

const ehEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** admin.burpay.app/entrar: só a equipe Burpay, por e-mail e código (PRD · duas etapas). */
export function EntrarNaPlataforma() {
  const [email, setEmail] = useState('');
  const [mascara, setMascara] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [erroEmail, setErroEmail] = useState<string>();
  const pedir = usePedirCodigo();
  const confirmar = useConfirmarCodigo();
  const semInternet = useSemInternet();
  const router = useRouter();

  async function receber(e: FormEvent) {
    e.preventDefault();
    if (!ehEmail(email)) {
      setErroEmail('Digite o e-mail da equipe Burpay.');
      return;
    }
    setErroEmail(undefined);
    try {
      const r = await pedir.mutateAsync(email.trim());
      setMascara(r.mascara);
      setCodigo('');
    } catch (err) {
      setErroEmail(textoDoErro(err));
    }
  }

  async function entrar(valor = codigo, e?: FormEvent) {
    e?.preventDefault();
    if (valor.length < 6 || confirmar.isPending) return;
    try {
      await confirmar.mutateAsync({ celular: email.trim(), codigo: valor });
      // O servidor lê o cookie novo e abre o painel.
      router.replace('/');
      router.refresh();
    } catch {
      setCodigo('');
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-5 py-10">
      <span className="flex items-center gap-1.5">
        <span className="font-display text-[26px] leading-none font-extrabold italic">BURPAY</span>
        <span className="border border-solid border-text px-[3px] font-display text-[12px] font-bold">
          GYM
        </span>
      </span>
      {semInternet ? (
        <Banner tom="atencao" icone={SemSinal} titulo="Sem internet." anunciar>
          Para entrar, conecte o computador.
        </Banner>
      ) : null}
      {mascara === null ? (
        <form onSubmit={receber} noValidate className="flex flex-col gap-[18px]">
          <h1 className="m-0 font-display text-[52px] leading-[.9] font-extrabold uppercase">
            Painel da plataforma
          </h1>
          <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
            Só para a equipe Burpay. Mandamos um código para o seu e-mail.
          </p>
          <Field
            rotulo="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            erro={erroEmail}
          />
          <Button type="submit" bloco carregando={pedir.isPending} disabled={semInternet}>
            RECEBER CÓDIGO
          </Button>
        </form>
      ) : (
        <form onSubmit={(e) => void entrar(codigo, e)} className="flex flex-col gap-[18px]">
          <Button
            type="button"
            variante="fantasma"
            className="self-start px-0"
            onClick={() => setMascara(null)}
          >
            ← Trocar e-mail
          </Button>
          <h1 className="m-0 font-display text-[52px] leading-[.9] font-extrabold uppercase">
            Digite o código
          </h1>
          <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
            Mandamos 6 números para <strong className="font-semibold text-text">{mascara}</strong>.
          </p>
          <OtpField
            rotulo="Código"
            value={codigo}
            onValueChange={setCodigo}
            aoCompletar={(v) => void entrar(v)}
            erro={confirmar.isError ? textoDoErro(confirmar.error) : undefined}
            focoInicial
          />
          <Button type="submit" bloco carregando={confirmar.isPending} disabled={codigo.length < 6}>
            ENTRAR
          </Button>
        </form>
      )}
    </main>
  );
}
