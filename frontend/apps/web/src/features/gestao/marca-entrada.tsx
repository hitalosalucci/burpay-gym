'use client';

import {
  carregandoDaMarca,
  entradaDaMarca,
  texturaDaMarca,
  transicaoDaMarca,
  TEXTURA_FOGO,
  type EntradaDaMarca,
  type Marca,
  type TransicaoDaMarca,
} from '@burpay/contracts';
import { Segmented, Toggle, cn } from '@burpay/ui';
import { CheckCirculo, Info } from '@burpay/ui/icones';
import { TituloDeSecao } from './casca';

/**
 * Seções do painel Marca para a tela de entrada, a transição e o carregando (ADR 0023). Opções
 * que dependem de arquivos que a academia ainda não tem ficam fora, com o motivo.
 */
export function EditorDeEntradaETransicoes({
  marca,
  aoMudar,
}: {
  marca: Marca;
  aoMudar: (parcial: Partial<Marca>) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-5 border-0 border-t border-solid border-border p-0 pt-5">
      <legend className="sr-only">Entrada, transição e carregando</legend>
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 font-display text-[24px] leading-none font-extrabold uppercase">
          Entrada e transições
        </h2>
        <p className="m-0 text-[14px] text-text-muted">
          A primeira tela, a comemoração e a espera do app.
        </p>
      </div>
      <Logos marca={marca} />
      <Entrada marca={marca} aoMudar={(entrada) => aoMudar({ entrada })} />
      <Transicao marca={marca} aoMudar={(transicao) => aoMudar({ transicao })} />
      <Carregando marca={marca} aoMudar={(carregando) => aoMudar({ carregando })} />
    </fieldset>
  );
}

function Logos({ marca }: { marca: Marca }) {
  const itens = [
    { rotulo: 'Logo oficial', pronto: Boolean(marca.logos) },
    { rotulo: 'Logo horizontal', pronto: Boolean(marca.logos?.horizontal) },
    { rotulo: 'Camadas das asas', pronto: Boolean(marca.camadasAsas) },
    { rotulo: 'Camadas do símbolo', pronto: Boolean(marca.camadasSimbolo) },
  ];
  return (
    <section aria-label="Logos" className="flex flex-col gap-2">
      <TituloDeSecao>Logos</TituloDeSecao>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[14px]">
        {itens.map((i) => (
          <li
            key={i.rotulo}
            className={cn('flex items-center gap-1.5', i.pronto ? 'text-text' : 'text-text-muted')}
          >
            {i.pronto ? (
              <CheckCirculo tamanho={16} className="text-success" />
            ) : (
              <Info tamanho={16} />
            )}
            {i.rotulo} · {i.pronto ? 'configurada' : 'não configurada'}
          </li>
        ))}
      </ul>
      <p className="m-0 text-[13px] text-text-muted">
        As camadas fazem a logo bater asas. A equipe Burpay prepara a partir da sua logo.
      </p>
    </section>
  );
}

function Entrada({ marca, aoMudar }: { marca: Marca; aoMudar: (entrada: EntradaDaMarca) => void }) {
  const e = entradaDaMarca(marca);
  const temFogo = Boolean(texturaDaMarca(marca, TEXTURA_FOGO));
  const temPedra = (marca.texturas ?? []).some((t) => t.id !== TEXTURA_FOGO);
  const semLogo = !marca.logos;
  return (
    <section aria-label="Tela de entrada" className="flex flex-col gap-2">
      <TituloDeSecao>Tela de entrada</TituloDeSecao>
      <Segmented
        rotulo="Fundo da tela de entrada"
        valor={e.fundo}
        disabled={semLogo}
        aoMudar={(fundo) => aoMudar({ ...e, fundo })}
        opcoes={[
          { valor: 'liso', rotulo: 'Liso' },
          ...(temFogo ? [{ valor: 'fogo' as const, rotulo: 'Fogo' }] : []),
          ...(temPedra ? [{ valor: 'pedra' as const, rotulo: 'Pedra' }] : []),
        ]}
      />
      {semLogo ? (
        <p className="m-0 text-[13px] text-text-muted">
          A tela de entrada com fundo usa a logo oficial. Sem ela, fica a entrada padrão.
        </p>
      ) : null}
      {e.fundo !== 'liso' ? (
        <Toggle
          rotulo="Fogo em movimento"
          descricao="Desligado, a chama fica parada."
          checked={e.fogoEmMovimento}
          aoMudar={(fogoEmMovimento) => aoMudar({ ...e, fogoEmMovimento })}
        />
      ) : null}
    </section>
  );
}

function Transicao({
  marca,
  aoMudar,
}: {
  marca: Marca;
  aoMudar: (transicao: TransicaoDaMarca) => void;
}) {
  const t = transicaoDaMarca(marca);
  const momento = (chave: keyof TransicaoDaMarca['momentos'], ligado: boolean) =>
    aoMudar({ ...t, momentos: { ...t.momentos, [chave]: ligado } });
  return (
    <section aria-label="Transição" className="flex flex-col gap-2">
      <TituloDeSecao>Transição</TituloDeSecao>
      <Toggle
        rotulo="Abertura depois de entrar"
        checked={t.momentos.depoisDeEntrar}
        aoMudar={(v) => momento('depoisDeEntrar', v)}
      />
      <Toggle
        rotulo="Comemoração depois do check-in"
        checked={t.momentos.depoisDoCheckin}
        aoMudar={(v) => momento('depoisDoCheckin', v)}
      />
      <Toggle
        rotulo="Comemoração ao salvar o resultado"
        checked={t.momentos.aoSalvarResultado}
        aoMudar={(v) => momento('aoSalvarResultado', v)}
      />
      <TituloDeSecao>Estilo da comemoração</TituloDeSecao>
      <Segmented
        rotulo="Estilo da comemoração"
        valor={t.estilo}
        aoMudar={(estilo) => aoMudar({ ...t, estilo })}
        opcoes={[
          ...(marca.camadasSimbolo
            ? [{ valor: 'simbolo-voando' as const, rotulo: 'Símbolo voando' }]
            : []),
          { valor: 'so-texto', rotulo: 'Só o texto' },
        ]}
      />
    </section>
  );
}

function Carregando({
  marca,
  aoMudar,
}: {
  marca: Marca;
  aoMudar: (carregando: 'simbolo' | 'padrao') => void;
}) {
  if (!marca.camadasSimbolo)
    return (
      <section aria-label="Carregando" className="flex flex-col gap-2">
        <TituloDeSecao>Carregando</TituloDeSecao>
        <p className="m-0 text-[14px] text-text-muted">
          Esqueleto da tela, o padrão. O símbolo batendo asas precisa das camadas do símbolo.
        </p>
      </section>
    );
  return (
    <section aria-label="Carregando" className="flex flex-col gap-2">
      <TituloDeSecao>Carregando</TituloDeSecao>
      <Segmented
        rotulo="Animação de carregando"
        valor={carregandoDaMarca(marca)}
        aoMudar={aoMudar}
        opcoes={[
          { valor: 'simbolo', rotulo: 'Símbolo batendo asas' },
          { valor: 'padrao', rotulo: 'Padrão' },
        ]}
      />
    </section>
  );
}
