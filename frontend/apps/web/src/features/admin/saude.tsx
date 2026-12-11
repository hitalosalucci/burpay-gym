'use client';

import type { ChamadoDeSuporte, EstadoDoServico } from '@burpay/contracts';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Skeleton,
  StatusChip,
  cn,
  useToast,
  type TomDeSituacao,
} from '@burpay/ui';
import { formatarData, formatarHaQuanto, formatarHora } from '@burpay/ui/formatos';
import { Alerta, CheckCirculo, Escudo, MenosCirculo, Relogio } from '@burpay/ui/icones';
import {
  usePedirAcesso,
  useResponderChamado,
  useSaudeDaPlataforma,
} from '@/data/plataforma/plataforma.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Bloco, CabecalhoDaGestao, TituloDeSecao } from '../gestao/casca';
import { CascaDaPlataforma } from './casca';

const SERVICO: Record<
  EstadoDoServico,
  { tom: TomDeSituacao; texto: string; icone: React.ReactNode }
> = {
  ok: { tom: 'sucesso', texto: 'Funcionando', icone: <CheckCirculo tamanho={14} /> },
  lento: { tom: 'atencao', texto: 'Lento', icone: <Alerta tamanho={14} /> },
  fora: { tom: 'perigo', texto: 'Fora do ar', icone: <MenosCirculo tamanho={14} /> },
};

const PRIORIDADE: Record<ChamadoDeSuporte['prioridade'], string> = {
  alta: 'Alta',
  normal: 'Normal',
  baixa: 'Baixa',
};

/** Prazo de resposta: "16:30" hoje, "amanhã 10:00" e a data depois disso. */
function prazo(iso: string, agora: Date): string {
  const dia = formatarData(iso);
  const hoje = formatarData(agora);
  const amanha = formatarData(new Date(agora.getTime() + 24 * 3600 * 1000));
  const hora = formatarHora(iso);
  return dia === hoje ? hora : dia === amanha ? `amanhã ${hora}` : `${dia} ${hora}`;
}

/** /admin/health: serviços da plataforma, fila de suporte com acesso assistido e incidentes. */
export function SaudeDaPlataformaTela() {
  const consulta = useSaudeDaPlataforma();
  const pedir = usePedirAcesso();
  const responder = useResponderChamado();
  const { mostrar } = useToast();
  const agora = useAgora();
  const s = consulta.data;
  const abertos = s?.chamados.filter((c) => !c.respondido) ?? [];

  return (
    <CascaDaPlataforma secao="saude">
      <CabecalhoDaGestao
        sobre={`Hoje, ${formatarData(agora)} · ${formatarHora(agora)}`}
        titulo="Suporte e saúde"
      />
      {consulta.isPending ? (
        <Carregando rotulo="Carregando a saúde da plataforma" className="gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-80" />
        </Carregando>
      ) : consulta.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a saúde da plataforma"
          erro={consulta.error}
          refazer={() => void consulta.refetch()}
        />
      ) : s ? (
        <>
          <section
            aria-label="Serviços"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {s.servicos.map((x) => {
              const e = SERVICO[x.estado];
              return (
                <div
                  key={x.nome}
                  className="flex flex-col gap-2 rounded-card border border-solid border-border bg-surface p-4"
                >
                  <span className="text-[14px] font-semibold">{x.nome}</span>
                  <StatusChip tom={e.tom} icone={e.icone} className="self-start">
                    {e.texto}
                  </StatusChip>
                  <span className="text-[13px] text-text-muted">{x.detalhe}</span>
                </div>
              );
            })}
          </section>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
            <Bloco rotulo="Fila de suporte">
              <TituloDeSecao>Fila de suporte · {abertos.length}</TituloDeSecao>
              {pedir.isError || responder.isError ? (
                <Banner tom="perigo" anunciar>
                  {textoDoErro(pedir.error ?? responder.error)}
                </Banner>
              ) : null}
              {!abertos.length ? (
                <EmptyState
                  objeto="kettlebell"
                  titulo="Fila zerada"
                  texto="Nenhum chamado esperando resposta."
                />
              ) : (
                <ul className="m-0 flex list-none flex-col p-0">
                  {abertos.map((c) => {
                    const ate = Date.parse(c.responderAte);
                    const estourou = ate < agora.getTime();
                    return (
                      <li
                        key={c.id}
                        className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-t border-solid border-border py-3 first:border-t-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_80px_120px_160px]"
                      >
                        <span className="text-[15px] font-semibold">{c.academia}</span>
                        <span className="col-span-2 row-start-2 text-[14px] text-text-muted lg:col-span-1 lg:row-start-auto lg:text-text">
                          {c.assunto}
                        </span>
                        <span
                          className={cn(
                            'row-start-3 text-[13px] font-semibold lg:row-start-auto',
                            c.prioridade === 'alta'
                              ? 'text-danger'
                              : c.prioridade === 'normal'
                                ? 'text-text'
                                : 'text-text-muted',
                          )}
                        >
                          {c.prioridade === 'alta' ? (
                            <Alerta tamanho={13} className="mr-1 inline align-[-2px]" />
                          ) : null}
                          {PRIORIDADE[c.prioridade]}
                        </span>
                        <span
                          className={cn(
                            'row-start-3 text-[13px] lg:row-start-auto',
                            estourou ? 'font-semibold text-danger' : 'text-text-muted',
                          )}
                        >
                          <Relogio tamanho={13} className="mr-1 inline align-[-2px]" />
                          {estourou ? 'Atrasado' : `até ${prazo(c.responderAte, agora)}`}
                        </span>
                        <span className="col-start-2 row-start-1 justify-self-end lg:col-start-auto lg:row-start-auto">
                          <AcaoDoChamado
                            c={c}
                            agora={agora}
                            pedindo={pedir.isPending && pedir.variables === c.id}
                            respondendo={responder.isPending && responder.variables === c.id}
                            aoPedir={() =>
                              pedir.mutate(c.id, {
                                onSuccess: () =>
                                  mostrar({
                                    texto: `Pedido enviado ao dono da ${c.academia}.`,
                                    tom: 'sucesso',
                                  }),
                              })
                            }
                            aoResponder={() =>
                              responder.mutate(c.id, {
                                onSuccess: () =>
                                  mostrar({ texto: 'Chamado respondido.', tom: 'sucesso' }),
                              })
                            }
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="m-0 flex items-start gap-2 text-[13px] leading-[1.45] text-text-muted">
                <Escudo tamanho={16} className="mt-px shrink-0" />
                Entrar no painel de uma academia pede permissão do dono, vale por 2 horas, é somente
                leitura e fica no histórico dela.
              </p>
            </Bloco>
            <Bloco rotulo="Incidentes">
              <TituloDeSecao>Últimos incidentes</TituloDeSecao>
              <ol className="m-0 flex list-none flex-col gap-4 p-0">
                {s.incidentes.map((i) => {
                  const andamento = i.resolvidoEmMin === null;
                  return (
                    <li
                      key={i.id}
                      className="flex flex-col gap-1 border-l-2 border-solid border-border pl-3 data-andamento:border-warning"
                      data-andamento={andamento || undefined}
                    >
                      <span className="text-[12px] text-text-muted">
                        {formatarData(i.inicio) === formatarData(agora)
                          ? 'Hoje'
                          : formatarData(i.inicio)}
                        , {formatarHora(i.inicio)}
                        {' · '}
                        <span className={andamento ? 'font-semibold text-warning' : ''}>
                          {andamento ? 'Em andamento' : `Resolvido em ${i.resolvidoEmMin} min`}
                        </span>
                      </span>
                      <span className="text-[15px] font-semibold">{i.titulo}</span>
                      <span className="text-[13px] leading-[1.45] text-text-muted">{i.texto}</span>
                    </li>
                  );
                })}
              </ol>
            </Bloco>
          </div>
        </>
      ) : null}
    </CascaDaPlataforma>
  );
}

function AcaoDoChamado({
  c,
  agora,
  pedindo,
  respondendo,
  aoPedir,
  aoResponder,
}: {
  c: ChamadoDeSuporte;
  agora: Date;
  pedindo: boolean;
  respondendo: boolean;
  aoPedir: () => void;
  aoResponder: () => void;
}) {
  if (c.acesso.estado === 'ativo') {
    const min = Math.max(0, Math.round((Date.parse(c.acesso.ate) - agora.getTime()) / 60000));
    return (
      <StatusChip tom="sucesso" icone={<Escudo tamanho={14} />}>
        Acesso ativo ·{' '}
        {min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min} min`}
      </StatusChip>
    );
  }
  if (c.acesso.estado === 'pedido')
    return (
      <span className="text-[13px] text-text-muted">
        Pedido {formatarHaQuanto(c.acesso.pedidoEm, agora)} · esperando o dono
      </span>
    );
  return c.precisaDeAcesso ? (
    <Button tamanho="pequeno" variante="secundario" carregando={pedindo} onClick={aoPedir}>
      Pedir acesso
    </Button>
  ) : (
    <Button tamanho="pequeno" variante="secundario" carregando={respondendo} onClick={aoResponder}>
      Responder
    </Button>
  );
}
