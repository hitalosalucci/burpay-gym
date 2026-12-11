'use client';

import { useState, type ReactNode } from 'react';
import type { RegrasAgenda } from '@burpay/contracts';
import { inicioDaSemana, diaISO } from '@burpay/contracts/regras';
import {
  AvatarStack,
  Banner,
  Button,
  RadioCards,
  Segmented,
  Stepper,
  Toggle,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarHaQuanto, formatarPreco } from '@burpay/ui/formatos';
import { CheckCirculo } from '@burpay/ui/icones';
import {
  useGradeDaSemana,
  useHistoricoDaGestao,
  useSalvarRegras,
} from '@/data/gestao/gestao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { textoDoErro } from '@/lib/erros';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

/** Opções em minutos com rótulo; o valor atual entra na lista se não for um dos padrões. */
function opcoesDeMinutos(padroes: [number, string][], atual: number) {
  const lista = padroes.some(([m]) => m === atual)
    ? padroes
    : [...padroes, [atual, atual >= 60 ? `${atual / 60} h` : `${atual} min`] as [number, string]];
  return lista.sort((a, b) => b[0] - a[0]).map(([m, rotulo]) => ({ valor: String(m), rotulo }));
}

/** Linha de uma regra: nome e o que acontece à esquerda, controle à direita. */
function Regra({
  titulo,
  texto,
  children,
  empilhar,
}: {
  titulo: string;
  texto?: ReactNode;
  children: ReactNode;
  /** Controle embaixo do texto (grupos largos). */
  empilhar?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex gap-3 border-t border-solid border-border pt-3 first-of-type:border-t-0 first-of-type:pt-0',
        empilhar ? 'flex-col' : 'flex-row items-center justify-between',
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[16px] font-semibold">{titulo}</span>
        {texto ? <span className="text-[14px] leading-[1.35] text-text-muted">{texto}</span> : null}
      </span>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

const EXEMPLO = [
  { id: 'ex1', nome: 'Marina', iniciais: 'MA', cor: 1 as const },
  { id: 'ex2', nome: 'Thiago', iniciais: 'TL', cor: 2 as const },
  { id: 'ex3', nome: 'Gabi', iniciais: 'GR', cor: 3 as const },
  { id: 'ex4', nome: 'Nina', iniciais: 'NI', cor: 4 as const },
];

/** /dashboard/rules: check-in, agenda, presença, fila, atraso, confirmação e gamificação. */
export function RegrasTela() {
  const { academia } = useAcademiaAtual();
  const [r, setR] = useState<RegrasAgenda>(academia.regras);
  const [salvo, setSalvo] = useState(false);
  const salvar = useSalvarRegras();
  const { mostrar } = useToast();
  const t = useAgora();
  const grade = useGradeDaSemana(diaISO(inicioDaSemana(t)));
  const historico = useHistoricoDaGestao();
  const mudou = JSON.stringify(r) !== JSON.stringify(academia.regras);

  const mudar = (parcial: Partial<RegrasAgenda>) => {
    setSalvo(false);
    setR((atual) => ({ ...atual, ...parcial }));
  };
  const horas = [
    ...new Set([...(grade.data?.horas ?? []), ...r.confirmacaoVespera.horarios]),
  ].sort();
  const mudancas = (historico.data ?? []).filter((h) => h.area === 'regras').slice(0, 3);

  return (
    <CascaDaGestao secao="regras">
      <CabecalhoDaGestao
        sobre={`Valem para a ${academia.marca.nomeCurto} inteira`}
        titulo="Regras"
      />
      <form
        className="flex max-w-3xl flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          salvar.mutate(r, {
            onSuccess: () => setSalvo(true),
            onError: (erro) => mostrar({ texto: textoDoErro(erro), tom: 'erro' }),
          });
        }}
      >
        <Bloco rotulo="Check-in">
          <TituloDeSecao>Check-in</TituloDeSecao>
          <Regra
            titulo="Quando o check-in abre"
            texto={`Horas antes de cada aula, ou agenda livre para os próximos ${r.diasVisiveis} dias`}
            empilhar
          >
            <Segmented
              rotulo="Abertura do check-in"
              valor={r.abertura}
              aoMudar={(abertura) => mudar({ abertura })}
              opcoes={[
                { valor: '24h', rotulo: '24 h antes' },
                { valor: '2h', rotulo: '2 h antes' },
                { valor: 'livre', rotulo: `Agenda livre · ${r.diasVisiveis} dias` },
              ]}
            />
          </Regra>
          <Regra titulo="Fecha" texto="Depois disso, só o professor encaixa" empilhar>
            <Segmented
              rotulo="Fechamento do check-in"
              valor={String(r.fechaAntesMin)}
              aoMudar={(v) => mudar({ fechaAntesMin: Number(v) })}
              opcoes={opcoesDeMinutos(
                [
                  [30, '30 min antes'],
                  [10, '10 min antes'],
                  [0, 'Na hora'],
                ],
                r.fechaAntesMin,
              )}
            />
          </Regra>
          <Regra titulo="Cancelar sem falta" texto="Depois disso, cancelar conta falta" empilhar>
            <Segmented
              rotulo="Prazo de cancelamento"
              valor={String(r.cancelarSemFaltaMin)}
              aoMudar={(v) => mudar({ cancelarSemFaltaMin: Number(v) })}
              opcoes={opcoesDeMinutos(
                [
                  [180, '3 h antes'],
                  [60, '1 h antes'],
                  [30, '30 min antes'],
                ],
                r.cancelarSemFaltaMin,
              )}
            />
          </Regra>
          <Regra
            titulo="Quem vai na aula"
            texto="O que o aluno vê nos cards e no detalhe da aula"
            empilhar
          >
            <div className="flex flex-col gap-3">
              <Segmented
                rotulo="Quem vai na aula"
                valor={r.quemVai}
                aoMudar={(quemVai) => mudar({ quemVai })}
                opcoes={[
                  { valor: 'fotos', rotulo: 'Fotos e nomes' },
                  { valor: 'numero', rotulo: 'Só o número' },
                  { valor: 'oculto', rotulo: 'Não mostrar' },
                ]}
              />
              <div className="flex items-center gap-3 rounded-card bg-surface-raised px-3 py-2.5 text-[14px]">
                {r.quemVai === 'fotos' ? (
                  <AvatarStack pessoas={EXEMPLO} total={10} tamanho={28} />
                ) : null}
                <span className="text-text-muted">
                  Prévia no card:{' '}
                  <strong className="font-semibold text-text">
                    {r.quemVai === 'fotos'
                      ? 'Marina, Thiago e mais 8 vão'
                      : r.quemVai === 'numero'
                        ? '10 confirmados'
                        : 'só o número de vagas'}
                  </strong>
                </span>
              </div>
            </div>
          </Regra>
        </Bloco>

        <Bloco rotulo="Agenda do aluno">
          <TituloDeSecao>Agenda do aluno</TituloDeSecao>
          <Regra
            titulo="Dias à frente na agenda"
            texto="Os dias depois disso aparecem com a data em que abrem"
          >
            <Stepper
              compacto
              valor={r.diasVisiveis}
              min={3}
              max={14}
              unidade="dias"
              rotuloMenos="Menos dias na agenda"
              rotuloMais="Mais dias na agenda"
              aoMudar={(diasVisiveis) => mudar({ diasVisiveis })}
            />
          </Regra>
          <Regra
            titulo="Aulas por dia"
            texto="Quantas aulas o aluno reserva no mesmo dia, além do limite do plano"
          >
            <Stepper
              compacto
              valor={r.aulasPorDia}
              min={1}
              max={3}
              unidade={r.aulasPorDia === 1 ? 'aula' : 'aulas'}
              rotuloMenos="Menos aulas por dia"
              rotuloMais="Mais aulas por dia"
              aoMudar={(aulasPorDia) => mudar({ aulasPorDia })}
            />
          </Regra>
        </Bloco>

        <Bloco rotulo="Presença">
          <TituloDeSecao>Presença</TituloDeSecao>
          <RadioCards
            rotulo="Modo de presença"
            valor={r.presenca}
            aoMudar={(presenca) => mudar({ presenca })}
            opcoes={[
              {
                valor: 'checkin',
                titulo: 'Check-in vale presença',
                descricao:
                  'Quem fez check-in conta como presente. O professor só encaixa quem chegou sem check-in.',
              },
              {
                valor: 'chamada',
                titulo: 'Professor confirma',
                descricao:
                  'O professor faz a chamada. Quem não for marcado conta falta. Aula sem chamada fica como não confirmada.',
              },
            ]}
          />
          {r.presenca === 'chamada' ? (
            <Regra titulo="Prazo da chamada" texto="Horas depois do fim da aula">
              <Stepper
                compacto
                valor={r.prazoChamadaHoras}
                min={1}
                max={24}
                unidade="h"
                rotuloMenos="Menos horas para a chamada"
                rotuloMais="Mais horas para a chamada"
                aoMudar={(prazoChamadaHoras) => mudar({ prazoChamadaHoras })}
              />
            </Regra>
          ) : null}
        </Bloco>

        <Bloco rotulo="Fila e lotação">
          <TituloDeSecao>Fila e lotação</TituloDeSecao>
          <Toggle
            rotulo="Fila de espera"
            descricao="Quem está na fila entra sozinho quando abre vaga"
            checked={r.fila}
            aoMudar={(fila) => mudar({ fila })}
          />
          {r.fila ? (
            <Regra titulo="Promover até" texto="Antes da aula, para dar tempo de chegar" empilhar>
              <Segmented
                rotulo="Promover até"
                valor={String(r.promoverFilaAteMin)}
                aoMudar={(v) => mudar({ promoverFilaAteMin: Number(v) })}
                opcoes={opcoesDeMinutos(
                  [
                    [30, '30 min antes'],
                    [10, '10 min antes'],
                    [0, 'Na hora'],
                  ],
                  r.promoverFilaAteMin,
                )}
              />
            </Regra>
          ) : null}
        </Bloco>

        <Bloco rotulo="Inadimplência">
          <TituloDeSecao>Inadimplência</TituloDeSecao>
          <Regra
            titulo="Bloquear check-in depois de"
            texto="Dias de atraso. O aluno vê o motivo e paga com Pix na hora"
          >
            <Stepper
              compacto
              valor={r.bloqueioAtrasoDias}
              min={1}
              max={30}
              unidade="dias"
              rotuloMenos="Diminuir dias para bloquear"
              rotuloMais="Aumentar dias para bloquear"
              aoMudar={(bloqueioAtrasoDias) => mudar({ bloqueioAtrasoDias })}
            />
          </Regra>
          <Toggle
            rotulo="Aula avulsa por Pix"
            descricao={`Quem está no limite do plano paga ${formatarPreco(r.precoAvulsaCentavos)} e entra na aula`}
            checked={r.avulsaPix}
            aoMudar={(avulsaPix) => mudar({ avulsaPix })}
          />
        </Bloco>

        <Bloco rotulo="Confirmação obrigatória">
          <TituloDeSecao>Confirmação obrigatória</TituloDeSecao>
          <Toggle
            rotulo="Pedir confirmação na véspera"
            descricao="O aluno confirma ou libera a vaga para a fila"
            checked={r.confirmacaoVespera.ativa}
            aoMudar={(ativa) => mudar({ confirmacaoVespera: { ...r.confirmacaoVespera, ativa } })}
          />
          {r.confirmacaoVespera.ativa ? (
            <>
              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="mb-2 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
                  Horários que pedem
                </legend>
                <div className="flex flex-wrap gap-2">
                  {horas.map((h) => {
                    const ligado = r.confirmacaoVespera.horarios.includes(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        aria-pressed={ligado}
                        onClick={() =>
                          mudar({
                            confirmacaoVespera: {
                              ...r.confirmacaoVespera,
                              horarios: ligado
                                ? r.confirmacaoVespera.horarios.filter((x) => x !== h)
                                : [...r.confirmacaoVespera.horarios, h].sort(),
                            },
                          })
                        }
                        className={cn(
                          'flex h-11 min-w-[72px] items-center justify-center gap-1 rounded-ctl border border-solid px-3 text-[15px] font-semibold tabular-nums transition-colors duration-150',
                          ligado
                            ? 'border-text bg-text text-bg'
                            : 'border-border-strong bg-transparent text-text hover:bg-surface-raised',
                        )}
                      >
                        {ligado ? <CheckCirculo tamanho={14} /> : null}
                        {h}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <Regra titulo="Prazo" texto="Sem resposta até aqui, a vaga vai para a fila">
                <span className="text-[16px] font-semibold">
                  Véspera, {r.confirmacaoVespera.prazo}
                </span>
              </Regra>
            </>
          ) : null}
        </Bloco>

        <Bloco rotulo="Gamificação">
          <TituloDeSecao>Gamificação</TituloDeSecao>
          <Regra titulo="Meta mínima da semana" texto="O aluno escolhe entre este número e 6">
            <Stepper
              compacto
              valor={r.metaMinimaSemanal}
              min={1}
              max={6}
              unidade="x"
              rotuloMenos="Diminuir meta mínima"
              rotuloMais="Aumentar meta mínima"
              aoMudar={(metaMinimaSemanal) => mudar({ metaMinimaSemanal })}
            />
          </Regra>
          <Toggle
            rotulo="Ranking do mês"
            descricao="Todos os alunos aparecem; dá para desligar para a academia toda"
            checked={r.ranking}
            aoMudar={(ranking) => mudar({ ranking })}
          />
          <Toggle
            rotulo="Conquistas"
            descricao="Anilhas por aulas, semanas na meta e tempo de casa"
            checked={r.conquistas}
            aoMudar={(conquistas) => mudar({ conquistas })}
          />
        </Bloco>

        {mudancas.length ? (
          <section aria-labelledby="historico" className="flex flex-col gap-1.5">
            <TituloDeSecao id="historico">Últimas mudanças</TituloDeSecao>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] text-text-muted">
              {mudancas.map((m) => (
                <li key={m.id}>
                  {m.resumo} · {m.autor} · {formatarHaQuanto(m.em, t)}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {mudou || salvo ? (
          <div className="sticky bottom-[calc(72px+8px)] z-[5] flex flex-col gap-2 rounded-card border border-solid border-border bg-bg/95 p-3 backdrop-blur lg:bottom-4 lg:flex-row lg:items-center">
            {salvo && !mudou ? (
              <span
                role="status"
                className="flex flex-1 items-center gap-2 text-[15px] text-success"
              >
                <CheckCirculo tamanho={18} />
                Salvo. O app do aluno já segue estas regras.
              </span>
            ) : (
              <span className="flex-1 text-[14px] text-text-muted">
                {mudou ? 'Você tem mudanças sem salvar.' : 'Nada mudou ainda.'}
              </span>
            )}
            <div className="flex gap-2">
              <Button
                type="button"
                variante="secundario"
                disabled={!mudou || salvar.isPending}
                onClick={() => setR(academia.regras)}
              >
                Desfazer
              </Button>
              <Button
                type="submit"
                disabled={!mudou}
                carregando={salvar.isPending}
                className="flex-1"
              >
                SALVAR REGRAS
              </Button>
            </div>
          </div>
        ) : null}
        {salvar.isError ? (
          <Banner tom="perigo" titulo="Não deu para salvar">
            {textoDoErro(salvar.error)}
          </Banner>
        ) : null}
      </form>
    </CascaDaGestao>
  );
}
