'use client';

import { useDeferredValue, useState } from 'react';
import type { AulaDaEquipe, CandidatoAoEncaixe } from '@burpay/contracts';
import {
  Avatar,
  Banner,
  Button,
  Carregando,
  SearchField,
  Sheet,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { nomeCurto } from '@burpay/ui/formatos';
import { useBuscaParaEncaixe, useEncaixar } from '@/data/equipe/equipe.hooks';
import { codigoDoErro, textoDoErro } from '@/lib/erros';

/**
 * Folha "Encaixar na aula" (quadro professor/Lista): busca por nome ou celular, mostra a
 * situação do plano e passa da lotação só com confirmação (PRD · Encaixe pela equipe).
 */
export function FolhaDeEncaixe({
  aula,
  aberta,
  aoFechar,
}: {
  aula: AulaDaEquipe;
  aberta: boolean;
  aoFechar: () => void;
}) {
  const [termo, setTermo] = useState('');
  const adiado = useDeferredValue(termo);
  const busca = useBuscaParaEncaixe(aula.id, adiado);
  const encaixar = useEncaixar(aula.id);
  const { mostrar } = useToast();
  const [lotada, setLotada] = useState<CandidatoAoEncaixe | null>(null);
  const curta = termo.trim().length < 2;

  const fechar = () => {
    setTermo('');
    setLotada(null);
    encaixar.reset();
    aoFechar();
  };

  const tentar = (c: CandidatoAoEncaixe, confirmaLotacao: boolean) =>
    encaixar.mutate(
      { contaId: c.contaId, confirmaLotacao },
      {
        onSuccess: () => {
          mostrar({ texto: `${nomeCurto(c.nome)} está na aula.`, tom: 'sucesso' });
          fechar();
        },
        onError: (e) => {
          if (codigoDoErro(e) === 'AULA_LOTADA') setLotada(c);
        },
      },
    );

  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="ENCAIXAR NA AULA"
      descricao="Encaixe conta como presença e passa da lotação só se você confirmar."
    >
      {lotada ? (
        <div className="flex flex-col gap-3">
          <Banner tom="atencao" titulo="A aula está lotada." anunciar>
            {aula.ocupadas} de {aula.capacidade} vagas ocupadas. {nomeCurto(lotada.nome)} entra como
            vaga extra.
          </Banner>
          <Button bloco carregando={encaixar.isPending} onClick={() => tentar(lotada, true)}>
            ENCAIXAR MESMO ASSIM
          </Button>
          <Button variante="secundario" bloco onClick={() => setLotada(null)}>
            Escolher outra pessoa
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <SearchField
            rotulo="Buscar aluno"
            placeholder="Nome ou celular"
            value={termo}
            onValueChange={setTermo}
            autoComplete="off"
          />
          {encaixar.isError && codigoDoErro(encaixar.error) !== 'AULA_LOTADA' ? (
            <Banner tom="perigo" anunciar>
              {textoDoErro(encaixar.error)}
            </Banner>
          ) : null}
          {curta ? (
            <p className="m-0 text-[13px] text-text-muted">Digite pelo menos 2 letras do nome.</p>
          ) : busca.isPending ? (
            <Carregando rotulo="Buscando">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </Carregando>
          ) : busca.isError ? (
            <Banner tom="perigo">{textoDoErro(busca.error)}</Banner>
          ) : !busca.data?.length ? (
            <p className="m-0 text-[13px] text-text-muted" role="status">
              Ninguém com “{termo.trim()}”. Confira o nome ou cadastre no balcão.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col p-0" aria-label="Resultados">
              {busca.data.map((c) => (
                <li key={c.contaId}>
                  <button
                    type="button"
                    disabled={!c.pode || encaixar.isPending}
                    onClick={() => tentar(c, false)}
                    className={cn(
                      'flex min-h-14 w-full cursor-pointer items-center gap-2.5 border-0 border-t border-solid border-border bg-transparent py-2 text-left text-text',
                      'disabled:cursor-not-allowed',
                    )}
                  >
                    <Avatar nome={c.nome} iniciais={c.iniciais} cor={c.corAvatar} tamanho={34} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14px] font-semibold">{c.nome}</span>
                      <span
                        className={cn(
                          'truncate text-[12px]',
                          c.pode
                            ? 'text-text-muted'
                            : c.jaNaAula
                              ? 'text-text-muted'
                              : 'text-danger',
                        )}
                      >
                        {c.situacao}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'text-[14px] font-semibold',
                        c.pode ? 'text-accent-ink' : 'text-text-disabled',
                      )}
                    >
                      {c.pode ? 'Encaixar' : c.jaNaAula ? 'Na aula' : 'Bloqueado'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Sheet>
  );
}
