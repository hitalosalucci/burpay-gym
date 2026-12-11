'use client';

import { useState } from 'react';
import { diaISO } from '@burpay/contracts/regras';
import {
  ActivityGrid,
  Avatar,
  Button,
  Carregando,
  EmptyState,
  Skeleton,
  StatTile,
  StatTiles,
  TextAreaField,
  useToast,
} from '@burpay/ui';
import { plural } from '@burpay/ui/formatos';
import { Alerta } from '@burpay/ui/icones';
import { useAlunoDaEquipe, useSalvarNota } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { valorDoRecorde } from '../evolucao/apresentacao';

/** "há 9 meses", "há 2 anos", "há 3 dias". */
function haQuantoTempo(desde: string, agora: Date): string {
  const dias = Math.max(
    0,
    Math.floor((agora.getTime() - Date.parse(`${desde}T12:00:00-03:00`)) / 86_400_000),
  );
  if (dias < 31) return `há ${plural(Math.max(1, dias), 'dia', 'dias')}`;
  const meses = Math.floor(dias / 30.4);
  if (meses < 12) return `há ${plural(meses, 'mês', 'meses')}`;
  return `há ${plural(Math.floor(meses / 12), 'ano', 'anos')}`;
}

/** /professor/alunos/[id]: frequência, saúde, notas, recordes e ficha (quadro professor/Aluno). */
export function AlunoParaEquipe({ contaId }: { contaId: string }) {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const aluno = useAlunoDaEquipe(contaId);
  const montaFicha = usePode('wod:editar') && academia.tipo === 'academia';
  const a = aluno.data;

  return (
    <TelaInterna>
      <TopoDaTela voltar="/professor/alunos" rotuloVoltar="Voltar para alunos" titulo="Aluno" />
      {aluno.isPending ? (
        <Carregando rotulo="Carregando o aluno">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-[74px] w-full" />
          <Skeleton className="h-28 w-full rounded-card" />
        </Carregando>
      ) : aluno.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o aluno."
          erro={aluno.error}
          refazer={() => void aluno.refetch()}
        />
      ) : !a ? (
        <EmptyState
          objeto="cone"
          titulo="Aluno não encontrado"
          texto="A conta pode ter sido encerrada. Volte para a lista."
          acao={<Button render={<LinkAcademia href="/professor/alunos" />}>VER ALUNOS</Button>}
        />
      ) : (
        <>
          <section className="flex items-center gap-3">
            <Avatar nome={a.nome} iniciais={a.iniciais} cor={a.corAvatar} tamanho={56} />
            <span className="flex min-w-0 flex-col">
              <h2 className="m-0 truncate font-display text-[26px] leading-none font-extrabold uppercase">
                {a.nome}
              </h2>
              <span className="text-[13px] text-text-muted">
                {[
                  a.idade ? `${a.idade} anos` : null,
                  `na ${academia.marca.nomeCurto} ${haQuantoTempo(a.desde, agora)}`,
                  a.plano?.split(' · ')[0] ?? 'sem plano',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
          </section>

          <StatTiles>
            <StatTile
              valor={a.mediaPorSemana.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
              rotulo="aulas/semana"
            />
            <StatTile
              valor={a.semanasNaMeta}
              rotulo="semanas na meta"
              destaque={a.semanasNaMeta >= 4}
            />
            <StatTile valor={a.aulas} rotulo="aulas" />
          </StatTiles>

          {a.saude ? (
            <section
              aria-label="Saúde"
              className="flex flex-col gap-1 rounded-card border border-solid border-warning bg-surface p-3"
            >
              <span className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[1px] text-warning uppercase">
                <Alerta tamanho={16} /> Saúde · só a equipe vê
              </span>
              <span className="text-[14px] leading-[1.4]">{a.saude.texto}</span>
              {a.saude.detalhe ? (
                <span className="text-[13px] text-text-muted">Na lista: {a.saude.detalhe}</span>
              ) : null}
            </section>
          ) : null}

          <NotasDaEquipe key={a.notas} contaId={a.contaId} inicial={a.notas} />

          <section aria-label="Recordes" className="flex flex-col gap-1">
            <h3 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
              Recordes
            </h3>
            {a.recordes.length ? (
              <ul className="m-0 list-none p-0">
                {a.recordes.slice(0, 5).map((r) => (
                  <li
                    key={r.id}
                    className="flex min-h-11 items-center justify-between border-t border-solid border-border text-[14px]"
                  >
                    <span>{r.movimento}</span>
                    <span className="font-display text-[20px] font-bold tabular-nums">
                      {valorDoRecorde(r)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-[13px] text-text-muted">Nenhum recorde registrado ainda.</p>
            )}
          </section>

          <section aria-label="Últimas 4 semanas" className="flex flex-col gap-2">
            <h3 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
              Últimas 4 semanas · {plural(a.diasTreinados.length, 'treino', 'treinos')}
            </h3>
            <ActivityGrid
              dias={a.diasTreinados}
              hoje={diaISO(agora)}
              semanas={4}
              className="max-w-[168px]"
            />
          </section>

          {montaFicha ? (
            <div className="sticky bottom-0 mt-auto bg-bg pt-2 pb-1">
              <Button bloco render={<LinkAcademia href={`/professor/alunos/${a.contaId}/ficha`} />}>
                {a.temFicha ? 'EDITAR FICHA' : 'MONTAR FICHA'}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </TelaInterna>
  );
}

function NotasDaEquipe({ contaId, inicial }: { contaId: string; inicial: string }) {
  const [nota, setNota] = useState(inicial);
  const salvar = useSalvarNota(contaId);
  const { mostrar } = useToast();
  const mudou = nota.trim() !== inicial.trim();
  return (
    <section aria-label="Notas da equipe" className="flex flex-col gap-2">
      <TextAreaField
        rotulo="Notas da equipe"
        ajuda="Só a equipe vê. Escreva o que o próximo coach precisa saber."
        rows={3}
        maxLength={1000}
        value={nota}
        placeholder="Ex.: thruster com 25 kg sem dor. Pode subir 2,5 kg por semana."
        onChange={(e) => setNota(e.target.value)}
      />
      {mudou ? (
        <Button
          variante="secundario"
          tamanho="pequeno"
          carregando={salvar.isPending}
          onClick={() =>
            salvar.mutate(nota, {
              onSuccess: () => mostrar({ texto: 'Nota salva.', tom: 'sucesso' }),
              onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
            })
          }
        >
          Salvar nota
        </Button>
      ) : null}
    </section>
  );
}
