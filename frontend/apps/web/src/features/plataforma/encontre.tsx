'use client';

import { useQueryState, parseAsString } from 'nuqs';
import { useDeferredValue, type FormEvent } from 'react';
import type { AcademiaPublica } from '@burpay/contracts';
import { calcularMarca } from '@burpay/tokens';
import {
  Banner,
  BrandMark,
  Button,
  CodeField,
  EmptyState,
  SearchField,
  Skeleton,
  cn,
} from '@burpay/ui';
import { Avancar, SemSinal } from '@burpay/ui/icones';
import { useBuscaDeAcademias } from '@/data/academias/academias.hooks';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { urlDaAcademia } from '@/lib/endereco/endereco';

const urlDeEntrada = (a: AcademiaPublica) => urlDaAcademia(a.endereco, '/boas-vindas');

function LinhaDaAcademia({
  academia,
  destaque,
}: {
  academia: AcademiaPublica;
  destaque?: boolean;
}) {
  const m = academia.marca;
  return (
    <a
      href={urlDeEntrada(academia)}
      className={cn(
        'flex min-h-16 items-center gap-3 border-0 border-t border-solid border-border px-3.5 py-3 text-text no-underline first:border-t-0',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-ink',
        destaque && 'border-l-3 border-l-accent bg-surface',
      )}
    >
      <BrandMark sigla={m.sigla} variaveis={calcularMarca(m).variaveis} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[16px] font-semibold">{m.nome}</span>
        <span className="text-[13px] text-text-muted">
          {m.unidade} · {m.cidade}
        </span>
      </span>
      <Avancar tamanho={20} className="shrink-0 text-text-muted" />
    </a>
  );
}

function Resultados({ termo }: { termo: string }) {
  const busca = useBuscaDeAcademias(termo);
  if (termo.trim().length < 2) return null;
  if (busca.isPending) {
    return (
      <div aria-busy className="flex flex-col gap-2" aria-label="Buscando">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }
  if (busca.isError) {
    return (
      <Banner
        tom="perigo"
        titulo="Não deu para buscar agora."
        acao={
          <Button variante="secundario" tamanho="pequeno" onClick={() => busca.refetch()}>
            Tentar de novo
          </Button>
        }
      >
        Confira a conexão e tente de novo.
      </Banner>
    );
  }
  if (busca.data.length === 0) {
    return (
      <EmptyState
        objeto="anilha"
        nivel="h3"
        titulo="Nenhum box com esse nome"
        texto="Confira a grafia ou peça o link para o seu box."
      />
    );
  }
  return (
    <div
      aria-label="Boxes encontrados"
      role="list"
      className="flex flex-col overflow-hidden rounded-card border border-solid border-border"
    >
      {busca.data.map((a, i) => (
        <div role="listitem" key={a.id} className="contents">
          <LinhaDaAcademia academia={a} destaque={i === 0} />
        </div>
      ))}
    </div>
  );
}

export interface EncontreProps {
  /** Código que veio de /c/CODIGO e não existe. */
  naoEncontrado?: string;
}

/** Encontre seu box: só no domínio principal, para quem chega sem o link do box. */
export function Encontre({ naoEncontrado }: EncontreProps) {
  const [codigo, setCodigo] = useQueryState('codigo', parseAsString.withDefault(''));
  const [termo, setTermo] = useQueryState('busca', parseAsString.withDefault(''));
  const codigoAdiado = useDeferredValue(codigo);
  const semInternet = useSemInternet();
  const porCodigo = useBuscaDeAcademias(codigoAdiado);
  const exato = porCodigo.data?.find((a) => a.endereco.codigo === codigoAdiado);
  const codigoInexistente =
    codigoAdiado.length >= 4 && porCodigo.isSuccess && !exato && codigoAdiado === codigo;

  function entrar(e: FormEvent) {
    e.preventDefault();
    if (exato) window.location.assign(urlDeEntrada(exato));
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[22px] px-5 pt-7 pb-6">
      <p className="m-0 flex items-center gap-2" aria-label="Burpay Gym">
        <span aria-hidden className="font-display text-[30px] leading-none font-extrabold italic">
          BURPAY
        </span>
        <span
          aria-hidden
          className="border-2 border-solid border-text px-[5px] pt-px font-display text-[13px] font-bold"
        >
          GYM
        </span>
      </p>

      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 font-display text-[52px] leading-[.92] font-extrabold">
          ENCONTRE
          <br />
          SEU BOX
        </h1>
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          Digite o código do box ou busque pelo nome.
        </p>
      </div>

      {naoEncontrado ? (
        <Banner tom="atencao" titulo={`Não achamos “${naoEncontrado}”.`} anunciar>
          Confira o link com o seu box ou busque pelo nome.
        </Banner>
      ) : null}
      {semInternet ? (
        <Banner tom="atencao" icone={SemSinal} titulo="Sem internet." anunciar>
          A busca volta quando a conexão voltar.
        </Banner>
      ) : null}

      <form onSubmit={entrar} className="flex flex-col gap-2.5">
        <CodeField
          rotulo="Código do box"
          value={codigo}
          onValueChange={(v) => void setCodigo(v || null)}
          placeholder="USINA"
          enterKeyHint="go"
          erro={
            codigoInexistente ? 'Nenhum box com esse código. Confira com o seu box.' : undefined
          }
          ajuda="Está no cartaz e no link que o box manda."
        />
        {exato ? (
          <div className="flex flex-col overflow-hidden rounded-card border border-solid border-border">
            <LinhaDaAcademia academia={exato} destaque />
          </div>
        ) : null}
      </form>

      <div className="flex flex-col gap-2.5">
        <SearchField
          rotulo="Ou busque"
          value={termo}
          onValueChange={(v) => void setTermo(v || null)}
          placeholder="Nome do box ou cidade"
        />
        <Resultados termo={termo} />
      </div>

      <p className="m-0 mt-auto text-[13px] leading-[1.45] text-text-muted">
        Tem o link do seu box? Entre direto por ele.
      </p>
    </main>
  );
}
