'use client';

import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl, chavesNaUrl } from '@/lib/url/parametros';
import type { BlocoDoTreino, TreinoDeHoje, VersaoDoTreino } from '@burpay/contracts';
import { cargaPorPorcentagem } from '@burpay/contracts/regras';
import { Button, Carregando, EmptyState, RankList, Segmented, Skeleton } from '@burpay/ui';
import {
  formatarData,
  formatarDiaDaSemana,
  formatarHora,
  formatarKg,
  plural,
} from '@burpay/ui/formatos';
import { useTreinoDeHoje } from '@/data/treinos/treinos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { CascaDoAluno } from '../aluno/casca';
import { ErroDaTela } from '../aluno/estados';
import { FichaDaSemana } from './ficha-resumo';

const VERSOES = ['rx', 'scaled', 'iniciante'] as const;
export const ROTULO_DA_VERSAO: Record<VersaoDoTreino, string> = {
  rx: 'RX',
  scaled: 'Scaled',
  iniciante: 'Iniciante',
};

const parametros = {
  tipo: parseAsString,
  versao: literalNaUrl(VERSOES).withDefault('rx'),
};

/** /workout: WOD do dia (box) ou a ficha (academia). */
export function Treino() {
  const { academia } = useAcademiaAtual();
  return (
    <CascaDoAluno aba="treino" className="gap-4">
      {academia.tipo === 'box' ? <WodDoDia /> : <FichaDaSemana />}
    </CascaDoAluno>
  );
}

function Cabecalho() {
  const agora = useAgora();
  return (
    <header className="flex flex-col gap-0.5">
      <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
        {formatarDiaDaSemana(agora)} · {formatarData(agora)}
      </span>
      <h1 className="m-0 font-display text-[36px] leading-none font-extrabold">TREINO DO DIA</h1>
    </header>
  );
}

function WodDoDia() {
  const { academia } = useAcademiaAtual();
  const hoje = useTreinoDeHoje();
  const [q, setQ] = useQueryStates(parametros, {
    history: 'replace',
    urlKeys: chavesNaUrl(parametros),
  });

  if (hoje.isPending) {
    return (
      <>
        <Cabecalho />
        <Carregando rotulo="Carregando o treino">
          <Skeleton className="h-11 w-full rounded-ctl" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-48 w-full rounded-card" />
        </Carregando>
      </>
    );
  }
  if (hoje.isError) {
    return (
      <>
        <Cabecalho />
        <ErroDaTela
          titulo="Não deu para abrir o treino."
          erro={hoje.error}
          refazer={() => void hoje.refetch()}
        />
      </>
    );
  }
  if (!hoje.data.length) {
    return (
      <>
        <Cabecalho />
        <EmptyState
          objeto="kettlebell"
          titulo="O WOD de hoje ainda não saiu"
          texto="O coach publica na véspera, às 20h. Enquanto isso, garanta sua vaga."
          acao={<Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>}
        />
      </>
    );
  }
  const atual = hoje.data.find((t) => t.wod.modalidadeId === q.tipo) ?? hoje.data[0]!;
  const nomeDo = (id: string) => academia.modalidades.find((m) => m.id === id)?.nome ?? id;

  return (
    <>
      <Cabecalho />
      {hoje.data.length > 1 ? (
        <Segmented
          rotulo="Tipo de aula"
          valor={atual.wod.modalidadeId}
          aoMudar={(tipo) => void setQ({ tipo })}
          opcoes={hoje.data.map((t) => ({
            valor: t.wod.modalidadeId,
            rotulo: nomeDo(t.wod.modalidadeId).toUpperCase(),
          }))}
        />
      ) : null}
      {atual.wod.blocos.map((b) =>
        b.versoes ? (
          <BlocoPrincipal
            key={b.id}
            bloco={b}
            versao={q.versao}
            aoMudar={(versao) => void setQ({ versao })}
          />
        ) : (
          <BlocoSimples key={b.id} bloco={b} />
        ),
      )}
      <Turma treino={atual} />
      <Registrar treino={atual} />
    </>
  );
}

function BlocoSimples({ bloco }: { bloco: BlocoDoTreino }) {
  const c = bloco.carga;
  return (
    <section
      aria-label={bloco.titulo}
      className="flex flex-col gap-1 border-b border-solid border-border pb-3.5"
    >
      <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
        {bloco.titulo}
      </span>
      {bloco.texto ? <span className="text-[16px] leading-[1.4]">{bloco.texto}</span> : null}
      {c ? (
        c.umRmKg ? (
          <span className="text-[14px] text-text-muted">
            Seu 1RM: {formatarKg(c.umRmKg)} →{' '}
            <strong className="font-semibold text-accent-ink">
              {formatarKg(cargaPorPorcentagem(c.umRmKg, c.porcentagem))}
            </strong>
          </span>
        ) : (
          <LinkAcademia
            href="/progress/records"
            className="text-[14px] font-semibold text-accent-ink"
          >
            Registre seu 1RM de {c.movimento.toLowerCase()} para ver a carga
          </LinkAcademia>
        )
      ) : null}
    </section>
  );
}

function BlocoPrincipal({
  bloco,
  versao,
  aoMudar,
}: {
  bloco: BlocoDoTreino;
  versao: VersaoDoTreino;
  aoMudar: (v: VersaoDoTreino) => void;
}) {
  const movimentos = bloco.versoes?.[versao] ?? [];
  return (
    <section
      aria-label={bloco.titulo}
      className="flex flex-col gap-3 rounded-card border border-solid border-border bg-surface p-4"
    >
      <span className="text-[12px] font-semibold tracking-[1px] text-secondary">
        {bloco.titulo}
      </span>
      <Segmented
        rotulo="Versão do treino"
        valor={versao}
        aoMudar={aoMudar}
        opcoes={VERSOES.map((v) => ({ valor: v, rotulo: ROTULO_DA_VERSAO[v] }))}
      />
      <span className="font-display text-[44px] leading-none font-extrabold tabular-nums">
        {bloco.esquema}
      </span>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0" aria-live="polite">
        {movimentos.map((m) => (
          <li key={m} className="flex items-center gap-2.5 text-[16px]">
            <span aria-hidden className="h-[2px] w-3 shrink-0 bg-accent" />
            {m}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Turma({ treino }: { treino: TreinoDeHoje }) {
  const t = treino.turmaAnterior;
  if (!t || !t.linhas.length) return null;
  const hora = formatarHora(t.inicio);
  return (
    <section aria-label={`Resultados da turma das ${hora}`} className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[18px] font-bold">TURMA DAS {hora}</span>
        <span className="text-[12px] text-text-muted">
          {plural(t.total, 'resultado', 'resultados')}
        </span>
      </div>
      <RankList
        rotulo={`Turma das ${hora}`}
        tamanhoDoValor="medio"
        linhas={t.linhas.map((l) => ({
          posicao: l.posicao,
          nome: l.nome,
          etiqueta: ROTULO_DA_VERSAO[l.versao],
          valor: l.marca,
        }))}
      />
    </section>
  );
}

function Registrar({ treino }: { treino: TreinoDeHoje }) {
  const minha = treino.minhaAula;
  if (treino.wod.resultado.tipo === 'nenhum') return null;
  if (!minha) {
    return (
      <div className="mt-auto flex flex-col gap-2 pt-2">
        <p className="m-0 text-center text-[14px] text-text-muted">
          Faça check-in numa aula de hoje para registrar o seu resultado.
        </p>
        <Button bloco variante="secundario" render={<LinkAcademia href="/schedule" />}>
          VER AULAS DE HOJE
        </Button>
      </div>
    );
  }
  if (!minha.podeRegistrar) {
    return (
      <p className="m-0 mt-auto pt-2 text-center text-[14px] text-text-muted">
        Registre o seu resultado depois da aula das {formatarHora(minha.inicio)}.
      </p>
    );
  }
  return (
    <Button
      bloco
      className="mt-auto"
      render={<LinkAcademia href={`/workout/result/${minha.aulaId}`} />}
    >
      {minha.registrado ? 'VER MEU RESULTADO' : 'REGISTRAR MEU RESULTADO'}
    </Button>
  );
}
