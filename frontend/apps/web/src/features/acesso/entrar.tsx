'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useQueryState, parseAsString } from 'nuqs';
import { Banner, Button, Field, OtpField, useToast } from '@burpay/ui';
import { chaveDaAbertura } from '@/features/abertura/apresentacao';
import { SemSinal } from '@burpay/ui/icones';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useConfirmarCodigo, usePedirCodigo } from '@/data/sessao/sessao.hooks';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { CabecalhoDaAcademia, destinoSeguro } from './cabecalho';

const REENVIO_S = 42;
const ehEmail = (s: string) => s.includes('@');

function loginValido(s: string): boolean {
  const t = s.trim();
  if (ehEmail(t)) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
  return t.replace(/\D/g, '').length >= 10;
}

/** Contagem regressiva em segundos (reenvio do código). */
function useContagem(inicio: number, ligado: boolean) {
  const [s, setS] = useState(inicio);
  useEffect(() => {
    if (!ligado || s <= 0) return;
    const t = setTimeout(() => setS((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [s, ligado]);
  return { segundos: s, reiniciar: () => setS(inicio) };
}

/** Entrar com código: celular ou e-mail, depois os 6 números. Sem senha. */
export function Entrar() {
  const { academia } = useAcademiaAtual();
  const rota = useRotaDaAcademia();
  const [volta] = useQueryState('next', parseAsString);
  const [login, setLogin] = useState('');
  const [mascara, setMascara] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [erroLogin, setErroLogin] = useState<string>();
  const pedir = usePedirCodigo();
  const confirmar = useConfirmarCodigo();
  const semInternet = useSemInternet();
  const { mostrar } = useToast();
  const { segundos, reiniciar } = useContagem(REENVIO_S, mascara !== null);

  async function receber(e: FormEvent) {
    e.preventDefault();
    if (!loginValido(login)) {
      setErroLogin('Digite o celular com DDD ou o e-mail.');
      return;
    }
    setErroLogin(undefined);
    try {
      const r = await pedir.mutateAsync(login.trim());
      setMascara(r.mascara);
      setCodigo('');
      reiniciar();
    } catch (err) {
      setErroLogin(textoDoErro(err));
    }
  }

  async function reenviar(canal: 'sms' | 'whatsapp') {
    await pedir.mutateAsync(login.trim());
    reiniciar();
    mostrar({ texto: canal === 'whatsapp' ? 'Código enviado por WhatsApp.' : 'Código reenviado.' });
  }

  async function entrar(valor = codigo, e?: FormEvent) {
    e?.preventDefault();
    if (valor.length < 6 || confirmar.isPending) return;
    try {
      await confirmar.mutateAsync({ celular: login.trim(), codigo: valor });
      // A abertura da academia faz a transição para dentro do app (ADR 0022).
      try {
        // Com a transição "depois de entrar" desligada na marca (ADR 0023), não repete a abertura.
        if (academia.marca.transicao?.momentos.depoisDeEntrar !== false)
          sessionStorage.removeItem(chaveDaAbertura(academia.endereco.slug));
      } catch {
        // Sem sessionStorage: a abertura aparece do mesmo jeito.
      }
      // Recarrega para o servidor ler o cookie novo e abrir a área do perfil.
      window.location.assign(rota(destinoSeguro(volta)));
    } catch {
      setCodigo('');
    }
  }

  const minutos = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-7">
      <CabecalhoDaAcademia />

      {semInternet ? (
        <Banner tom="atencao" icone={SemSinal} titulo="Sem internet." anunciar>
          Para entrar, conecte o celular.
        </Banner>
      ) : null}

      {mascara === null ? (
        <form onSubmit={receber} noValidate className="flex flex-1 flex-col justify-end gap-[18px]">
          <h1 className="m-0 font-display text-[60px] leading-[.9] font-extrabold">
            ENTRE PARA
            <br />
            TREINAR
          </h1>
          <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
            Use o celular ou e-mail que você deu no box. Mandamos um código, sem senha.
          </p>
          <Field
            rotulo="Celular ou e-mail"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            autoComplete="username"
            inputMode="email"
            placeholder="(11) 98765-4321"
            erro={erroLogin}
          />
          <Button type="submit" bloco carregando={pedir.isPending} disabled={semInternet}>
            RECEBER CÓDIGO
          </Button>
        </form>
      ) : (
        <form
          onSubmit={(e) => void entrar(codigo, e)}
          className="flex flex-1 flex-col justify-end gap-[18px]"
        >
          <Button
            type="button"
            variante="fantasma"
            className="self-start px-0"
            onClick={() => setMascara(null)}
          >
            ← Trocar {ehEmail(login) ? 'e-mail' : 'número'}
          </Button>
          <h1 className="m-0 font-display text-[60px] leading-[.9] font-extrabold">
            DIGITE O
            <br />
            CÓDIGO
          </h1>
          <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
            Mandamos 6 números por {ehEmail(login) ? 'e-mail' : 'SMS'} para{' '}
            <strong className="font-semibold text-text">{mascara}</strong>.
          </p>
          <OtpField
            rotulo="Código"
            value={codigo}
            onValueChange={setCodigo}
            aoCompletar={(v) => void entrar(v)}
            erro={confirmar.isError ? textoDoErro(confirmar.error) : undefined}
            focoInicial
          />
          <p className="m-0 text-[14px] text-text-muted" aria-live="polite">
            {segundos > 0 ? (
              <>
                Reenviar em <strong className="text-text tabular-nums">{minutos}</strong>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void reenviar('sms')}
                className="cursor-pointer border-0 bg-transparent p-0 font-body text-[14px] font-semibold text-accent-ink underline"
              >
                Reenviar código
              </button>
            )}
            {' · '}
            <button
              type="button"
              onClick={() => void reenviar('whatsapp')}
              className="cursor-pointer border-0 bg-transparent p-0 font-body text-[14px] font-semibold text-accent-ink underline"
            >
              mandar por WhatsApp
            </button>
          </p>
          <Button type="submit" bloco carregando={confirmar.isPending} disabled={codigo.length < 6}>
            ENTRAR
          </Button>
        </form>
      )}

      <p className="m-0 text-center text-[15px] text-text-muted">
        Primeira vez na {academia.marca.nomeCurto}?{' '}
        <LinkAcademia href="/sign-up/account" className="font-semibold text-accent-ink">
          Criar conta
        </LinkAcademia>
      </p>
    </main>
  );
}
