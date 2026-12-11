'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { BrandMark, Button, IconButton } from '@burpay/ui';
import { Fechar } from '@burpay/ui/icones';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useCaminhoNaAcademia } from '@/lib/endereco/caminho';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { arquivosDoAppInstalado, conviteDeInstalacao, ehCelular } from '@/lib/pwa/convite';
import { guardarArquivosDoApp, useAppInstalado, useInstalarDireto } from '@/lib/pwa/instalacao';

const nada = () => () => undefined;
const EVENTO_DISPENSADO = 'burpay:instalar-dispensado';

/** Fechado nesta sessão do navegador: volta na próxima visita, até instalar. */
function useDispensado(slug: string): [boolean, () => void] {
  const chave = `${EVENTO_DISPENSADO}:${slug}`;
  const dispensado = useSyncExternalStore(
    (avisar) => {
      window.addEventListener(EVENTO_DISPENSADO, avisar);
      return () => window.removeEventListener(EVENTO_DISPENSADO, avisar);
    },
    () => sessionStorage.getItem(chave) === '1',
    () => true,
  );
  const dispensar = useCallback(() => {
    sessionStorage.setItem(chave, '1');
    window.dispatchEvent(new Event(EVENTO_DISPENSADO));
  }, [chave]);
  return [dispensado, dispensar];
}

/**
 * Convite fixo no topo enquanto o app não está instalado (ADR 0005). Instala direto quando o
 * navegador deixa (Android) e, no iPhone, leva às instruções de /install. Ao instalar, guarda
 * manifest e ícones no aparelho; o resto do build já vem no pré-cache do service worker.
 */
export function BannerDeInstalacao() {
  const { academia } = useAcademiaAtual();
  const m = academia.marca;
  const rota = useRotaDaAcademia();
  const caminho = useCaminhoNaAcademia();
  const instalado = useAppInstalado();
  const instalarDireto = useInstalarDireto();
  const celular = useSyncExternalStore(
    nada,
    () => ehCelular(navigator.userAgent, navigator.maxTouchPoints),
    () => false,
  );
  const [dispensado, dispensar] = useDispensado(academia.endereco.slug);

  // Instalado pelo convite ou pelo menu do navegador; no iPhone, ao abrir pelo ícone.
  useEffect(() => {
    const guardar = () => void guardarArquivosDoApp(arquivosDoAppInstalado(rota));
    if (instalado) guardar();
    window.addEventListener('appinstalled', guardar);
    return () => window.removeEventListener('appinstalled', guardar);
  }, [instalado, rota]);

  const convite = conviteDeInstalacao({
    instalado,
    podeDireto: instalarDireto !== null,
    celular,
    dispensado,
    rota: caminho,
  });
  if (!convite) return null;

  return (
    <aside
      aria-label="Instalar o app"
      className="mx-auto flex w-full max-w-md items-center gap-3 border-0 border-b border-solid border-border bg-surface py-2 pr-1 pl-4"
    >
      {m.icones ? (
        // Ícone pronto de public/, já no pré-cache: o next/image pediria outra versão à rede.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.icones.png192} alt="" className="size-10 shrink-0 rounded-[10px]" />
      ) : (
        <BrandMark sigla={m.sigla} className="size-10 rounded-[10px] text-[18px]" />
      )}
      <p className="m-0 min-w-0 flex-1 text-[14px] leading-[1.3]">
        <strong className="font-semibold">{m.nomeCurto}</strong> na sua tela de início, com avisos
        das aulas.
      </p>
      {convite === 'direto' && instalarDireto ? (
        <Button tamanho="pequeno" onClick={() => void instalarDireto()}>
          INSTALAR
        </Button>
      ) : (
        <Button tamanho="pequeno" render={<LinkAcademia href="/install" />}>
          INSTALAR
        </Button>
      )}
      <IconButton variante="limpo" rotulo="Fechar" onClick={dispensar}>
        <Fechar tamanho={18} />
      </IconButton>
    </aside>
  );
}
