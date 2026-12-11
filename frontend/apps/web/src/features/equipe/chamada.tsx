'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  ListRow,
  PresenceCheck,
  Skeleton,
  useToast,
} from '@burpay/ui';
import { formatarHora, plural, rotuloDoDia, tituloDoDia } from '@burpay/ui/formatos';
import { useFecharChamada, useListaDaAula, useMarcarPresenca } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { TOM_DO_MARCADOR } from './apresentacao';
import { FolhaDeEncaixe } from './encaixe';
import { useSobreDaAula } from './lista';

const FOLHAS = ['encaixe'] as const;

/**
 * /coach/classes/[id]/attendance: modo B (PRD · Check-in e presença). Um toque marca presente;
 * ao fechar, quem não foi marcado vira falta. Depois do prazo, as reservas ficam não confirmadas.
 */
export function ChamadaTela({ aulaId }: { aulaId: string }) {
  const lista = useListaDaAula(aulaId);
  const marcar = useMarcarPresenca(aulaId);
  const fechar = useFecharChamada(aulaId);
  const agora = useAgora();
  const encaixa = usePode('checkin:encaixar');
  const { mostrar } = useToast();
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(FOLHAS));
  const l = lista.data;
  const sobre = useSobreDaAula(l, 'CHAMADA');
  const voltar = `/coach/classes/${aulaId}`;

  const presentes = l?.pessoas.filter((p) => p.presente).length ?? 0;
  const total = l?.pessoas.length ?? 0;
  const faltas = total - presentes;
  const situacao = l?.aula.chamada.situacao;
  const aberta = situacao === 'aberta';

  const aoMarcar = (contaId: string | null, presente: boolean) =>
    marcar.mutate(
      { contaId, presente },
      { onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }) },
    );

  return (
    <TelaInterna>
      <TopoDaTela
        voltar={voltar}
        rotuloVoltar="Voltar para a lista"
        sobre={sobre}
        titulo={
          l
            ? `${tituloDoDia(l.aula.inicio, agora).split(',')[0]}, ${formatarHora(l.aula.inicio)}`
            : 'Chamada'
        }
      />
      {lista.isPending ? (
        <Carregando rotulo="Carregando a chamada">
          <Skeleton className="h-16 w-40" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Carregando>
      ) : lista.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a chamada."
          erro={lista.error}
          refazer={() => void lista.refetch()}
        />
      ) : !l ? (
        <EmptyState
          objeto="cone"
          titulo="Aula não encontrada"
          texto="Ela pode ter sido cancelada. Volte para as aulas de hoje."
          acao={<Button render={<LinkAcademia href="/coach" />}>VOLTAR PARA HOJE</Button>}
        />
      ) : l.modo === 'checkin' ? (
        <EmptyState
          objeto="kettlebell"
          titulo="Aqui o check-in já vale presença"
          texto="Não precisa fazer chamada. Veja quem veio na lista da aula."
          acao={<Button render={<LinkAcademia href={voltar} />}>VER A LISTA</Button>}
        />
      ) : (
        <>
          <div className="flex items-end justify-between gap-3">
            <p className="m-0 flex items-baseline gap-2" aria-live="polite">
              <span className="font-display text-[56px] leading-none font-extrabold tabular-nums">
                {presentes}
              </span>
              <span className="text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
                de {total} presentes
              </span>
            </p>
            {aberta && total > 0 ? (
              <Button
                variante="fantasma"
                tamanho="pequeno"
                onClick={() => aoMarcar(null, presentes < total)}
              >
                {presentes < total ? 'Marcar todos' : 'Desmarcar todos'}
              </Button>
            ) : null}
          </div>

          {situacao === 'antes' ? (
            <Banner tom="info">
              A chamada abre às {formatarHora(l.aula.inicio)}, quando a aula começa.
            </Banner>
          ) : situacao === 'fechada' ? (
            <Banner tom="sucesso" titulo="Chamada fechada.">
              {plural(l.aula.chamada.presentes, 'presente', 'presentes')}
              {l.aula.chamada.faltas
                ? `, ${plural(l.aula.chamada.faltas, 'falta', 'faltas')}.`
                : ', sem faltas.'}{' '}
              Os alunos já veem na semana deles.
            </Banner>
          ) : situacao === 'nao-feita' ? (
            <Banner tom="atencao" titulo="Prazo da chamada encerrado.">
              As {total} reservas ficaram como não confirmadas e não contam falta.
            </Banner>
          ) : null}

          {total ? (
            <ul className="m-0 list-none p-0" aria-label="Chamada">
              {l.pessoas.map((p) => (
                <li key={p.contaId}>
                  <ListRow
                    nome={p.nome}
                    iniciais={p.iniciais}
                    etiqueta={p.marcador.texto}
                    tom={TOM_DO_MARCADOR[p.marcador.tipo]}
                    acao={
                      <PresenceCheck
                        nome={p.nome}
                        marcado={p.presente}
                        disabled={!aberta}
                        aoMudar={(v) => aoMarcar(p.contaId, v)}
                      />
                    }
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              tamanho="bloco"
              objeto="kettlebell"
              titulo="Ninguém reservou esta aula"
              texto={encaixa && aberta ? 'Encaixe quem chegou sem reserva.' : undefined}
            />
          )}

          {aberta ? (
            <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-bg pt-2 pb-1">
              <p className="m-0 text-[13px] text-text-muted">
                Quem não for marcado vira falta ao fechar a chamada. Prazo:{' '}
                {rotuloDoDia(l.prazoDaChamada, agora)} até {formatarHora(l.prazoDaChamada)}.
              </p>
              {encaixa ? (
                <Button variante="secundario" bloco onClick={() => void setFolha('encaixe')}>
                  + Encaixar aluno
                </Button>
              ) : null}
              <Button
                bloco
                carregando={fechar.isPending}
                disabled={marcar.isPending}
                onClick={() =>
                  fechar.mutate(undefined, {
                    onSuccess: (r) =>
                      mostrar({
                        texto: `Chamada fechada: ${plural(r.aula.chamada.presentes, 'presente', 'presentes')}.`,
                        tom: 'sucesso',
                      }),
                    onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                  })
                }
              >
                FECHAR CHAMADA{faltas ? ` · ${plural(faltas, 'FALTA', 'FALTAS')}` : ''}
              </Button>
            </div>
          ) : null}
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
