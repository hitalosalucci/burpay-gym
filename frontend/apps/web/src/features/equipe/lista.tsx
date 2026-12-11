'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { ListaDaAula } from '@burpay/contracts';
import {
  Button,
  Carregando,
  EmptyState,
  ListRow,
  Skeleton,
  StatTile,
  StatTiles,
  cn,
} from '@burpay/ui';
import { diasAte, formatarHora, rotuloDoDia, tituloDoDia } from '@burpay/ui/formatos';
import { PessoaMais } from '@burpay/ui/icones';
import { useListaDaAula } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { nomeDaModalidade, TOM_DO_MARCADOR } from './apresentacao';
import { FolhaDeEncaixe } from './encaixe';

const FOLHAS = ['encaixe'] as const;

/** "agora", "16:40" ou "ontem" (check-in feito em outro dia). */
function horaDoCheckin(em: string, agora: Date): string {
  if (agora.getTime() - Date.parse(em) < 60_000) return 'agora';
  return diasAte(em, agora) === 0 ? formatarHora(em) : rotuloDoDia(em, agora);
}

/** Sobretítulo das telas da aula: "LISTA · CROSSFIT · COACH BIA". */
export function useSobreDaAula(l: ListaDaAula | null | undefined, prefixo: string) {
  const { academia } = useAcademiaAtual();
  if (!l) return prefixo;
  const papel = academia.tipo === 'box' ? 'COACH' : 'PROF.';
  return `${prefixo} · ${nomeDaModalidade(academia, l.aula.modalidadeId)} · ${papel} ${l.aula.coach.apelido}`;
}

/** /coach/classes/[id]: quem vem, o que pede atenção e o encaixe (quadro professor/Lista). */
export function ListaDaAulaTela({ aulaId }: { aulaId: string }) {
  const lista = useListaDaAula(aulaId);
  const agora = useAgora();
  const encaixa = usePode('checkin:encaixar');
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(FOLHAS));
  const l = lista.data;
  const sobre = useSobreDaAula(l, 'LISTA');
  const encerrada =
    !!l && (l.aula.chamada.situacao === 'fechada' || l.aula.chamada.situacao === 'nao-feita');
  const voltar = '/coach';

  return (
    <TelaInterna>
      <TopoDaTela
        voltar={voltar}
        rotuloVoltar="Voltar para hoje"
        sobre={sobre}
        titulo={
          l
            ? `${tituloDoDia(l.aula.inicio, agora).split(',')[0]}, ${formatarHora(l.aula.inicio)}`
            : 'Aula'
        }
      />
      {lista.isPending ? (
        <Carregando rotulo="Carregando a lista">
          <Skeleton className="h-[74px] w-full" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Carregando>
      ) : lista.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a lista."
          erro={lista.error}
          refazer={() => void lista.refetch()}
        />
      ) : !l ? (
        <EmptyState
          objeto="cone"
          titulo="Aula não encontrada"
          texto="Ela pode ter sido cancelada. Volte para as aulas de hoje."
          acao={<Button render={<LinkAcademia href={voltar} />}>VOLTAR PARA HOJE</Button>}
        />
      ) : (
        <>
          <StatTiles>
            <StatTile
              valor={
                <>
                  {l.aula.ocupadas}
                  {l.aula.capacidade !== null ? (
                    <span className="text-[20px] text-text-muted">/{l.aula.capacidade}</span>
                  ) : null}
                </>
              }
              rotulo="com check-in"
            />
            <StatTile valor={l.aula.naFila} rotulo="na fila" />
            <StatTile valor={l.aula.atencao} rotulo="pedem atenção" destaque={l.aula.atencao > 0} />
          </StatTiles>
          <p className="m-0 text-[13px] text-text-muted">
            {l.modo === 'checkin'
              ? 'Quem fez check-in já está presente.'
              : l.aula.chamada.situacao === 'antes'
                ? `A chamada abre às ${formatarHora(l.aula.inicio)}, quando a aula começa.`
                : 'Presença só conta depois da chamada.'}
          </p>

          {l.pessoas.length ? (
            <ul className="m-0 list-none p-0" aria-label="Pessoas na aula">
              {l.pessoas.map((p) => (
                <li key={p.contaId}>
                  <ListRow
                    nome={p.nome}
                    iniciais={p.iniciais}
                    cor={p.encaixe ? undefined : p.corAvatar}
                    etiqueta={p.marcador.texto}
                    tom={TOM_DO_MARCADOR[p.marcador.tipo]}
                    acao={
                      <span className="text-[13px] text-text-muted tabular-nums">
                        {p.checkinEm ? horaDoCheckin(p.checkinEm, agora) : ''}
                      </span>
                    }
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              tamanho="bloco"
              objeto="kettlebell"
              titulo="Ninguém fez check-in ainda"
              texto={encaixa ? 'Encaixe quem chegou sem reserva.' : 'A lista enche perto da hora.'}
            />
          )}

          <div className={cn('sticky bottom-0 mt-auto flex flex-col gap-2 bg-bg pt-2 pb-1')}>
            {l.modo === 'chamada' && l.aula.chamada.situacao !== 'antes' ? (
              <Button
                bloco
                render={<LinkAcademia href={`/coach/classes/${l.aula.id}/attendance`} />}
              >
                {l.aula.chamada.situacao === 'aberta' ? 'FAZER A CHAMADA' : 'VER A CHAMADA'}
              </Button>
            ) : null}
            {encaixa && !encerrada ? (
              <Button
                bloco
                variante={
                  l.modo === 'chamada' && l.aula.chamada.situacao !== 'antes'
                    ? 'secundario'
                    : 'primario'
                }
                onClick={() => void setFolha('encaixe')}
              >
                <PessoaMais tamanho={20} /> ENCAIXAR ALUNO
              </Button>
            ) : null}
          </div>
          <FolhaDeEncaixe
            aula={l.aula}
            aberta={folha === 'encaixe'}
            aoFechar={() => void setFolha(null)}
          />
        </>
      )}
    </TelaInterna>
  );
}
