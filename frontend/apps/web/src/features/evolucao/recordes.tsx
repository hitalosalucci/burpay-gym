'use client';

import { useState, type FormEvent } from 'react';
import { useQueryStates } from 'nuqs';
import { literalNaUrl, chavesNaUrl } from '@/lib/url/parametros';
import type { CategoriaDeRecorde, Recorde, UnidadeDeRecorde } from '@burpay/contracts';
import { lerTempo } from '@burpay/contracts/regras';
import {
  Button,
  Carregando,
  ChipGroup,
  EmptyState,
  Field,
  IconButton,
  Segmented,
  Sheet,
  Skeleton,
  useToast,
} from '@burpay/ui';
import { Estrela, Mais } from '@burpay/ui/icones';
import { diasAte, formatarDataCompleta } from '@burpay/ui/formatos';
import { useNovoRecorde, useRecordes } from '@/data/treinos/treinos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { textoDoErro } from '@/lib/erros';
import { lerNumero, mascaraTempo } from '@/lib/mascaras';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { evolucaoDoRecorde, valorDoRecorde } from './apresentacao';

const CATEGORIAS = ['forca', 'lpo', 'ginastica', 'benchmark'] as const;
const ROTULO: Record<CategoriaDeRecorde, string> = {
  forca: 'Força',
  lpo: 'LPO',
  ginastica: 'Ginástica',
  benchmark: 'Benchmarks',
};
const UNIDADE_PADRAO: Record<CategoriaDeRecorde, UnidadeDeRecorde> = {
  forca: 'kg',
  lpo: 'kg',
  ginastica: 'reps',
  benchmark: 'tempo',
};

const parametros = {
  categoria: literalNaUrl(CATEGORIAS).withDefault('forca'),
  novo: literalNaUrl(['1'] as const),
};

const dataDe = (iso: string) => `${iso}T12:00:00-03:00`;

/** /progress/records: recordes pessoais por categoria, com o último em destaque. */
export function Recordes() {
  const recordes = useRecordes();
  const agora = useAgora();
  const [q, setQ] = useQueryStates(parametros, {
    history: 'replace',
    urlKeys: chavesNaUrl(parametros),
  });
  const lista = recordes.data ?? [];
  const ultimo = [...lista].sort((a, b) => b.data.localeCompare(a.data))[0];
  const daCategoria = lista
    .filter((r) => r.categoria === q.categoria)
    .sort((a, b) => b.data.localeCompare(a.data));

  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/progress"
        rotuloVoltar="Voltar para evolução"
        titulo="Recordes"
        acao={
          <IconButton rotulo="Adicionar recorde" onClick={() => void setQ({ novo: '1' })}>
            <Mais tamanho={22} />
          </IconButton>
        }
      />
      {recordes.isPending ? (
        <Carregando rotulo="Carregando seus recordes">
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </Carregando>
      ) : recordes.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os recordes."
          erro={recordes.error}
          refazer={() => void recordes.refetch()}
        />
      ) : (
        <>
          {ultimo ? (
            <section
              aria-label="Último recorde"
              className="flex items-center gap-3 rounded-card bg-accent px-4 py-3.5 text-on-accent"
            >
              <Estrela tamanho={28} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[12px] font-semibold tracking-[1px]">
                  {diasAte(dataDe(ultimo.data), agora) === 0
                    ? 'NOVO · HOJE'
                    : `ÚLTIMO · ${formatarDataCompleta(dataDe(ultimo.data))}`}
                </span>
                <span className="truncate font-semibold">{ultimo.movimento}</span>
                <span className="text-[13px]">{evolucaoDoRecorde(ultimo)}</span>
              </span>
              <span className="font-display text-[40px] leading-none font-extrabold tabular-nums">
                {valorDoRecorde(ultimo)}
              </span>
            </section>
          ) : null}
          <ChipGroup
            rotulo="Categorias"
            valor={q.categoria}
            aoMudar={(categoria) => void setQ({ categoria })}
            opcoes={CATEGORIAS.map((c) => ({ valor: c, rotulo: ROTULO[c] }))}
          />
          {daCategoria.length ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {daCategoria.map((r) => (
                <Linha key={r.id} r={r} agora={agora} />
              ))}
            </ul>
          ) : (
            <EmptyState
              objeto="anilha"
              titulo={`Nenhum recorde de ${ROTULO[q.categoria].toLowerCase()} ainda`}
              texto="Registre a sua melhor marca para acompanhar a evolução."
              acao={<Button onClick={() => void setQ({ novo: '1' })}>ADICIONAR RECORDE</Button>}
            />
          )}
        </>
      )}
      <NovoRecorde
        aberta={q.novo === '1'}
        categoria={q.categoria}
        aoFechar={() => void setQ({ novo: null })}
      />
    </TelaInterna>
  );
}

function Linha({ r, agora }: { r: Recorde; agora: Date }) {
  const quando =
    diasAte(dataDe(r.data), agora) === 0 ? 'Hoje' : `Em ${formatarDataCompleta(dataDe(r.data))}`;
  const evolucao = evolucaoDoRecorde(r);
  return (
    <li className="flex min-h-[60px] items-center gap-3 border-b border-solid border-border py-2">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{r.movimento}</span>
        <span className="text-[13px] text-text-muted">{quando}</span>
      </span>
      <span className="flex flex-col items-end">
        <span className="font-display text-[24px] leading-none font-bold tabular-nums">
          {valorDoRecorde(r)}
        </span>
        <span
          className={
            evolucao === 'primeiro'
              ? 'text-[12px] text-text-muted'
              : 'text-[12px] font-semibold text-success'
          }
        >
          {evolucao}
        </span>
      </span>
    </li>
  );
}

function NovoRecorde({
  aberta,
  categoria,
  aoFechar,
}: {
  aberta: boolean;
  categoria: CategoriaDeRecorde;
  aoFechar: () => void;
}) {
  const novo = useNovoRecorde();
  const { mostrar } = useToast();
  const [movimento, setMovimento] = useState('');
  const [cat, setCat] = useState<CategoriaDeRecorde>(categoria);
  const [valor, setValor] = useState('');
  const [erros, setErros] = useState<{ movimento?: string; valor?: string }>({});
  const unidade = UNIDADE_PADRAO[cat];

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const numero = unidade === 'tempo' ? lerTempo(valor) : lerNumero(valor);
    const e = {
      movimento: movimento.trim().length < 2 ? 'Escreva o movimento.' : undefined,
      valor:
        !numero || numero <= 0
          ? unidade === 'tempo'
            ? 'Escreva o tempo como 7:42.'
            : 'Escreva o valor.'
          : undefined,
    };
    setErros(e);
    if (e.movimento || e.valor) return;
    try {
      const r = await novo.mutateAsync({ movimento, categoria: cat, unidade, valor: numero! });
      mostrar({
        texto: r.novo
          ? `Recorde novo: ${r.recorde.movimento}, ${valorDoRecorde(r.recorde)}.`
          : `Seu recorde continua ${valorDoRecorde(r.recorde)}.`,
        tom: r.novo ? 'sucesso' : 'neutro',
      });
      setMovimento('');
      setValor('');
      aoFechar();
    } catch (err) {
      mostrar({ texto: textoDoErro(err), tom: 'erro' });
    }
  }

  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : aoFechar())}
      titulo="NOVO RECORDE"
      descricao="Só vira recorde se for melhor que a sua marca atual."
    >
      <form noValidate onSubmit={(ev) => void salvar(ev)} className="flex flex-col gap-3">
        <Segmented
          rotulo="Categoria"
          valor={cat}
          aoMudar={setCat}
          opcoes={CATEGORIAS.map((c) => ({ valor: c, rotulo: ROTULO[c] }))}
        />
        <Field
          rotulo="Movimento"
          placeholder={cat === 'benchmark' ? 'Fran' : 'Back squat'}
          value={movimento}
          onChange={(ev) => setMovimento(ev.target.value)}
          erro={erros.movimento}
        />
        <Field
          rotulo={
            unidade === 'kg' ? 'Carga (kg)' : unidade === 'tempo' ? 'Tempo' : 'Repetições seguidas'
          }
          inputMode={unidade === 'kg' ? 'decimal' : 'numeric'}
          placeholder={unidade === 'tempo' ? '7:42' : ''}
          value={valor}
          onChange={(ev) =>
            setValor(
              unidade === 'tempo'
                ? mascaraTempo(ev.target.value)
                : ev.target.value.replace(/[^\d,.]/g, ''),
            )
          }
          erro={erros.valor}
        />
        <Button type="submit" bloco carregando={novo.isPending}>
          SALVAR RECORDE
        </Button>
      </form>
    </Sheet>
  );
}
