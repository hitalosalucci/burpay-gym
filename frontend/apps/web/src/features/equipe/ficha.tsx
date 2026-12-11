'use client';

import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import type { ExercicioDaFicha, FichaCompleta, FichasDoAluno } from '@burpay/contracts';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  IconButton,
  OptionPills,
  Sheet,
  Skeleton,
  Stepper,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarHora, formatarKg, nomeCurto } from '@burpay/ui/formatos';
import { Lapis, Mais, Voltar } from '@burpay/ui/icones';
import { useFichasDoAluno, useSalvarFichas } from '@/data/equipe/equipe.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { lerNumero } from '@/lib/mascaras';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';

const DESCANSOS = ['30', '45', '60', '90', '120'] as const;
const LETRAS = 'ABCDEFGH';

/** "4 × 10 · 40 kg · 90 s". */
export function resumoDoExercicio(e: ExercicioDaFicha): string {
  return [
    `${e.series} × ${e.repeticoes}`,
    e.cargaKg ? formatarKg(e.cargaKg) : null,
    `${e.descansoSeg} s`,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** /professor/alunos/[id]/ficha: editor das fichas A, B, C… (quadro professor/Ficha). */
export function EditorDeFicha({ contaId }: { contaId: string }) {
  const { academia } = useAcademiaAtual();
  const fichas = useFichasDoAluno(contaId);
  const voltar = `/professor/alunos/${contaId}`;

  return (
    <TelaInterna>
      {fichas.isPending ? (
        <>
          <TopoDaTela voltar={voltar} rotuloVoltar="Voltar para o aluno" titulo="Ficha" />
          <Carregando rotulo="Carregando a ficha">
            <Skeleton className="h-14 w-full" />
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </Carregando>
        </>
      ) : fichas.isError ? (
        <>
          <TopoDaTela voltar={voltar} rotuloVoltar="Voltar para o aluno" titulo="Ficha" />
          <ErroDaTela
            titulo="Não deu para abrir a ficha."
            erro={fichas.error}
            refazer={() => void fichas.refetch()}
          />
        </>
      ) : !fichas.data ? (
        <>
          <TopoDaTela voltar={voltar} rotuloVoltar="Voltar para o aluno" titulo="Ficha" />
          <EmptyState
            objeto="kettlebell"
            titulo={academia.tipo === 'box' ? 'No box o treino é o WOD' : 'Aluno não encontrado'}
            texto={
              academia.tipo === 'box'
                ? 'Monte o treino da turma em Treinos.'
                : 'Volte para a lista de alunos.'
            }
            acao={
              <Button
                render={
                  <LinkAcademia
                    href={academia.tipo === 'box' ? '/professor/wod' : '/professor/alunos'}
                  />
                }
              >
                {academia.tipo === 'box' ? 'VER TREINOS' : 'VER ALUNOS'}
              </Button>
            }
          />
        </>
      ) : (
        <Editor key={fichas.dataUpdatedAt} dados={fichas.data} voltar={voltar} />
      )}
    </TelaInterna>
  );
}

function Editor({ dados, voltar }: { dados: FichasDoAluno; voltar: string }) {
  const [fichas, setFichas] = useState<FichaCompleta[]>(dados.fichas);
  const [aba, setAba] = useQueryState(
    'ficha',
    parseAsString.withDefault(dados.fichas[0]?.id ?? ''),
  );
  const [editando, setEditando] = useQueryState('exercicio', parseAsString);
  const salvar = useSalvarFichas(dados.aluno.contaId);
  const { mostrar } = useToast();
  const atual = fichas.find((f) => f.id === aba) ?? fichas[0];
  const primeiro = nomeCurto(dados.aluno.nome).split(' ')[0]!;
  const mudou = JSON.stringify(fichas) !== JSON.stringify(dados.fichas);
  const vazias = fichas.filter((f) => !f.itens.length);

  const mudarAtual = (m: (f: FichaCompleta) => FichaCompleta) =>
    setFichas((fs) => fs.map((f) => (f.id === atual?.id ? m(f) : f)));

  const novaFicha = () => {
    const letra = LETRAS[fichas.length] ?? String(fichas.length + 1);
    const f: FichaCompleta = {
      id: `fi-${letra.toLowerCase()}-${Date.now().toString(36)}`,
      nome: `Ficha ${letra}`,
      foco: '',
      duracaoMin: 45,
      autoria: '',
      itens: [],
    };
    setFichas((fs) => [...fs, f]);
    void setAba(f.id);
  };

  const mover = (i: number, d: -1 | 1) =>
    mudarAtual((f) => {
      const itens = [...f.itens];
      const [x] = itens.splice(i, 1);
      itens.splice(i + d, 0, x!);
      return { ...f, itens };
    });

  const enviar = (publicar: boolean) => {
    const prontas = fichas
      .filter((f) => f.itens.length)
      .map((f) => ({ ...f, foco: f.foco.trim() || 'Treino', autoria: f.autoria || 'Equipe' }));
    if (publicar && !prontas.length) {
      mostrar({ texto: 'Adicione pelo menos um exercício para publicar.', tom: 'erro' });
      return;
    }
    salvar.mutate(
      { fichas: prontas, publicar },
      {
        onSuccess: () =>
          mostrar({
            texto: publicar
              ? `Ficha publicada. ${primeiro} já vê no app.`
              : `Rascunho salvo. ${primeiro} continua vendo a ficha anterior.`,
            tom: 'sucesso',
          }),
        onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
      },
    );
  };

  const exercicioEditado =
    editando === 'novo' ? null : (atual?.itens.find((e) => e.id === editando) ?? null);

  return (
    <>
      <TopoDaTela
        voltar={voltar}
        rotuloVoltar="Voltar para o aluno"
        sobre={`Ficha de ${dados.aluno.nome}`}
        titulo={`${dados.objetivo} · ${dados.semanas} semanas`}
      />

      <div role="tablist" aria-label="Treinos" className="flex gap-1.5 overflow-x-auto pb-1">
        {fichas.map((f) => {
          const sel = f.id === atual?.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={sel}
              onClick={() => void setAba(f.id)}
              className={cn(
                'flex min-h-14 min-w-[72px] shrink-0 cursor-pointer flex-col items-start justify-center rounded-ctl border border-solid px-3 py-1.5 text-left font-body',
                sel ? 'border-text bg-text text-bg' : 'border-border bg-surface text-text',
              )}
            >
              <span className="font-display text-[20px] leading-none font-extrabold">
                {f.nome.replace('Ficha ', '')}
              </span>
              <span className={cn('max-w-[110px] truncate text-[11px]', !sel && 'text-text-muted')}>
                {f.foco || 'Novo treino'}
              </span>
            </button>
          );
        })}
        {fichas.length < LETRAS.length ? (
          <button
            type="button"
            onClick={novaFicha}
            aria-label="Novo treino"
            className="flex min-h-14 min-w-14 shrink-0 cursor-pointer items-center justify-center rounded-ctl border border-dashed border-border-strong bg-transparent text-text-muted"
          >
            <Mais tamanho={22} />
          </button>
        ) : null}
      </div>

      {!atual ? (
        <EmptyState
          tamanho="bloco"
          objeto="kettlebell"
          titulo={`${primeiro} ainda não tem ficha`}
          texto="Crie o primeiro treino e adicione os exercícios."
          acao={<Button onClick={novaFicha}>CRIAR TREINO A</Button>}
        />
      ) : (
        <section aria-label={atual.nome} className="flex flex-col gap-3">
          <Field
            rotulo="Foco do treino"
            value={atual.foco}
            maxLength={40}
            placeholder="Peito e tríceps"
            onChange={(e) => mudarAtual((f) => ({ ...f, foco: e.target.value }))}
          />
          {atual.itens.length ? (
            <ol className="m-0 list-none p-0">
              {atual.itens.map((e, i) => (
                <li
                  key={e.id}
                  className="flex min-h-16 items-center gap-2 border-t border-solid border-border py-1.5"
                >
                  <span className="flex flex-col">
                    <IconButton
                      rotulo={`Subir ${e.nome}`}
                      disabled={i === 0}
                      onClick={() => mover(i, -1)}
                      className="h-7 min-h-7"
                    >
                      <Voltar tamanho={16} className="rotate-90" />
                    </IconButton>
                    <IconButton
                      rotulo={`Descer ${e.nome}`}
                      disabled={i === atual.itens.length - 1}
                      onClick={() => mover(i, 1)}
                      className="h-7 min-h-7"
                    >
                      <Voltar tamanho={16} className="-rotate-90" />
                    </IconButton>
                  </span>
                  <span className="w-5 font-display text-[20px] font-extrabold text-text-muted">
                    {i + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-semibold">{e.nome}</span>
                    <span className="truncate text-[13px] text-text-muted">
                      {resumoDoExercicio(e)}
                    </span>
                  </span>
                  <IconButton rotulo={`Editar ${e.nome}`} onClick={() => void setEditando(e.id)}>
                    <Lapis tamanho={20} />
                  </IconButton>
                </li>
              ))}
            </ol>
          ) : (
            <p className="m-0 text-[13px] text-text-muted">Nenhum exercício neste treino ainda.</p>
          )}
          <Button variante="secundario" onClick={() => void setEditando('novo')}>
            <Mais tamanho={18} /> Adicionar exercício
          </Button>
          <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
            {primeiro} vê a ficha no app e marca cada série. Você acompanha as cargas que {primeiro}{' '}
            registrar.
          </p>
        </section>
      )}

      {vazias.length && fichas.length > vazias.length ? (
        <Banner tom="info">
          {vazias.map((f) => f.nome).join(', ')} sem exercícios não entra na publicação.
        </Banner>
      ) : null}

      <div className="sticky bottom-0 mt-auto flex flex-col gap-1.5 bg-bg pt-2 pb-1">
        <Button bloco carregando={salvar.isPending} onClick={() => enviar(true)}>
          PUBLICAR PARA {primeiro.toUpperCase()}
        </Button>
        <Button
          variante="fantasma"
          bloco
          disabled={!mudou || salvar.isPending}
          onClick={() => enviar(false)}
        >
          Salvar rascunho
        </Button>
        <span className="text-center text-[12px] text-text-muted" role="status">
          {mudou
            ? 'Mudanças ainda não salvas.'
            : dados.rascunhoEm
              ? `Rascunho salvo às ${formatarHora(dados.rascunhoEm)}`
              : dados.publicadaEm
                ? `Publicada em ${formatarData(dados.publicadaEm)}`
                : 'Ainda não publicada.'}
        </span>
      </div>

      {editando !== null && atual ? (
        <FolhaDoExercicio
          key={editando}
          inicial={exercicioEditado}
          aoFechar={() => void setEditando(null)}
          aoSalvar={(e) => {
            mudarAtual((f) => ({
              ...f,
              itens: f.itens.some((x) => x.id === e.id)
                ? f.itens.map((x) => (x.id === e.id ? e : x))
                : [...f.itens, e],
            }));
            void setEditando(null);
          }}
          aoRemover={
            exercicioEditado
              ? () => {
                  mudarAtual((f) => ({
                    ...f,
                    itens: f.itens.filter((x) => x.id !== exercicioEditado.id),
                  }));
                  void setEditando(null);
                }
              : undefined
          }
        />
      ) : null}
    </>
  );
}

function FolhaDoExercicio({
  inicial,
  aoFechar,
  aoSalvar,
  aoRemover,
}: {
  inicial: ExercicioDaFicha | null;
  aoFechar: () => void;
  aoSalvar: (e: ExercicioDaFicha) => void;
  aoRemover?: () => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? '');
  const [dica, setDica] = useState(inicial?.dica ?? '');
  const [series, setSeries] = useState(inicial?.series ?? 3);
  const [reps, setReps] = useState(inicial?.repeticoes ?? '12');
  const [carga, setCarga] = useState(
    inicial?.cargaKg ? String(inicial.cargaKg).replace('.', ',') : '',
  );
  const [descanso, setDescanso] = useState<(typeof DESCANSOS)[number]>(
    (DESCANSOS.find((d) => Number(d) === inicial?.descansoSeg) ??
      '60') as (typeof DESCANSOS)[number],
  );
  const [erro, setErro] = useState<{ nome?: string; reps?: string }>({});

  const salvar = () => {
    const e: typeof erro = {};
    if (nome.trim().length < 2) e.nome = 'Escreva o nome do exercício.';
    if (!reps.trim()) e.reps = 'Diga quantas repetições, como 10 ou até a falha.';
    setErro(e);
    if (Object.keys(e).length) return;
    const kg = lerNumero(carga);
    aoSalvar({
      id: inicial?.id ?? `ex-${Date.now().toString(36)}`,
      nome: nome.trim(),
      dica: dica.trim() || null,
      series,
      repeticoes: reps.trim(),
      cargaKg: kg && kg > 0 ? kg : null,
      descansoSeg: Number(descanso),
    });
  };

  return (
    <Sheet
      aberta
      aoMudar={(a) => (a ? null : aoFechar())}
      titulo={inicial ? 'EDITAR EXERCÍCIO' : 'NOVO EXERCÍCIO'}
      acoes={
        <>
          <Button bloco onClick={salvar}>
            {inicial ? 'SALVAR EXERCÍCIO' : 'ADICIONAR'}
          </Button>
          {aoRemover ? (
            <Button variante="secundario" bloco onClick={aoRemover}>
              Remover exercício
            </Button>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          rotulo="Exercício"
          value={nome}
          maxLength={60}
          placeholder="Supino reto com barra"
          erro={erro.nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <Field
          rotulo="Dica (opcional)"
          value={dica}
          maxLength={80}
          placeholder="Banco 3 · desça até tocar o peito"
          onChange={(e) => setDica(e.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold">Séries</span>
          <Stepper
            valor={series}
            min={1}
            max={10}
            aoMudar={setSeries}
            unidade="séries"
            rotuloMenos="Menos séries"
            rotuloMais="Mais séries"
            compacto
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field
            rotulo="Repetições"
            value={reps}
            maxLength={20}
            placeholder="10"
            erro={erro.reps}
            onChange={(e) => setReps(e.target.value)}
          />
          <Field
            rotulo="Carga (kg)"
            inputMode="decimal"
            value={carga}
            placeholder="Sem carga"
            onChange={(e) => setCarga(e.target.value.replace(/[^\d,.]/g, '').slice(0, 6))}
          />
        </div>
        <OptionPills
          rotulo="Descanso (segundos)"
          layout="faixa"
          opcoes={DESCANSOS.map((d) => ({ valor: d, rotulo: d }))}
          valor={descanso}
          aoMudar={setDescanso}
        />
      </div>
    </Sheet>
  );
}
