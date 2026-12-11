'use client';

import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { EdicaoDeWod, TipoDeResultado, VersaoDoTreino } from '@burpay/contracts';
import { diaISO, diasDaSemana, emDiaEHora, publicacaoDoWod } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  ChipGroup,
  EmptyState,
  Field,
  OptionPills,
  Segmented,
  Skeleton,
  TextAreaField,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarDiaCurto, formatarHora, rotuloDoDia } from '@burpay/ui/formatos';
import { Avancar, Voltar } from '@burpay/ui/icones';
import { useEdicaoDoWod, useSalvarWod, useWodsDaSemana } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { ROTULO_DA_VERSAO } from '../treino/treino';
import { CascaDaEquipe } from './casca';
import { maiuscula } from './hoje';
import { STATUS_DO_WOD } from './apresentacao';

const VERSOES = ['rx', 'scaled', 'iniciante'] as const;
const RESULTADOS: { valor: TipoDeResultado; rotulo: string }[] = [
  { valor: 'tempo', rotulo: 'Tempo' },
  { valor: 'rounds', rotulo: 'Rounds + reps' },
  { valor: 'carga', rotulo: 'Carga' },
  { valor: 'reps', rotulo: 'Repetições' },
  { valor: 'nenhum', rotulo: 'Sem resultado' },
];
const DIA_MS = 24 * 60 * 60 * 1000;

/** /coach/wod: monta e agenda o WOD de cada dia da semana (quadro professor/Wod). */
export function WodDaSemanaTela() {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const hoje = diaISO(agora);
  const [dia, setDia] = useQueryState('day', parseAsString.withDefault(hoje));
  const ids = academia.modalidades.map((m) => m.id);
  const [tipo, setTipo] = useQueryState('type', literalNaUrl(ids).withDefault(ids[0] ?? ''));
  const semana = useWodsDaSemana(dia, tipo);
  const edicao = useEdicaoDoWod(dia, tipo);

  if (academia.tipo !== 'box') {
    return (
      <CascaDaEquipe aba="alunos">
        <EmptyState
          tamanho="tela"
          objeto="kettlebell"
          titulo="Aqui o treino é por ficha"
          texto="Monte a ficha de cada aluno no perfil dele."
          acao={<Button render={<LinkAcademia href="/coach/students" />}>VER ALUNOS</Button>}
        />
      </CascaDaEquipe>
    );
  }

  const mudarSemana = (n: number) =>
    void setDia(diaISO(new Date(emDiaEHora(dia, '12:00').getTime() + n * 7 * DIA_MS)));
  const segunda = diasDaSemana(emDiaEHora(dia, '12:00'))[0]!;
  const semanaAtual = segunda === diasDaSemana(agora)[0];

  return (
    <CascaDaEquipe aba="treinos">
      <header className="flex flex-col gap-0.5">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
          {semanaAtual ? 'Esta semana' : `Semana de ${formatarData(`${segunda}T12:00:00-03:00`)}`}
        </span>
        <h1 className="m-0 font-display text-[40px] leading-none font-extrabold uppercase">
          Treinos da semana
        </h1>
      </header>

      <div className="flex items-center gap-1">
        <Button variante="fantasma" tamanho="pequeno" onClick={() => mudarSemana(-1)}>
          <Voltar tamanho={16} /> Anterior
        </Button>
        <span className="flex-1" />
        <Button variante="fantasma" tamanho="pequeno" onClick={() => mudarSemana(1)}>
          Próxima <Avancar tamanho={16} />
        </Button>
      </div>

      {semana.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a semana."
          erro={semana.error}
          refazer={() => void semana.refetch()}
        />
      ) : !semana.data ? (
        <Carregando rotulo="Carregando a semana">
          <Skeleton className="h-16 w-full" />
        </Carregando>
      ) : (
        <div role="group" aria-label="Dia" className="grid grid-cols-6 gap-1.5">
          {semana.data.map((w) => {
            const meio = `${w.data}T12:00:00-03:00`;
            const atual = w.data === dia;
            const st = STATUS_DO_WOD[w.status];
            return (
              <button
                key={w.data}
                type="button"
                aria-pressed={atual}
                aria-label={`${maiuscula(formatarDiaCurto(meio).toLowerCase())}, ${formatarData(meio)}: ${st.rotulo}`}
                onClick={() => void setDia(w.data)}
                className={cn(
                  'flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-ctl border border-solid px-0.5 py-1.5 font-body',
                  atual
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-border bg-surface text-text',
                )}
              >
                <span className="text-[13px] font-bold">{formatarDiaCurto(meio)}</span>
                <span
                  className={cn(
                    'text-[9px] font-semibold tracking-[.5px] uppercase',
                    !atual &&
                      {
                        sucesso: 'text-success',
                        info: 'text-info',
                        neutro: 'text-text-muted',
                        atencao: 'text-warning',
                        perigo: 'text-danger',
                        bloqueio: 'text-danger',
                      }[st.tom],
                  )}
                >
                  {st.rotulo}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {academia.modalidades.length > 1 ? (
        <ChipGroup
          rotulo="Tipo de aula"
          opcoes={academia.modalidades.map((m) => ({ valor: m.id, rotulo: m.nome, cor: m.cor }))}
          valor={tipo}
          aoMudar={(v) => void setTipo(v === ids[0] ? null : v)}
        />
      ) : null}

      {edicao.isPending ? (
        <Carregando rotulo="Carregando o treino">
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-40 w-full rounded-card" />
        </Carregando>
      ) : edicao.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o treino."
          erro={edicao.error}
          refazer={() => void edicao.refetch()}
        />
      ) : (
        <EditorDoWod key={`${dia}|${tipo}`} inicial={edicao.data} agora={agora} />
      )}
    </CascaDaEquipe>
  );
}

function EditorDoWod({ inicial, agora }: { inicial: EdicaoDeWod; agora: Date }) {
  const [e, setE] = useState(inicial);
  const [versao, setVersao] = useState<VersaoDoTreino>('rx');
  const [erros, setErros] = useState<{ formato?: string; rx?: string }>({});
  const salvar = useSalvarWod();
  const { mostrar } = useToast();
  const publicaEm = publicacaoDoWod(e.data);
  const jaSaiu = publicaEm <= agora;
  const diaDoWod = `${e.data}T12:00:00-03:00`;
  const nomeDoDia = formatarDiaCurto(diaDoWod).toLowerCase();
  const mudar = <K extends keyof EdicaoDeWod>(k: K, v: EdicaoDeWod[K]) =>
    setE((x) => ({ ...x, [k]: v }));

  const enviar = (publicar: boolean) => {
    const faltas: typeof erros = {};
    if (publicar && !e.formato.trim()) faltas.formato = 'Escreva o formato, como AMRAP 14.';
    if (publicar && !e.versoes.rx.trim()) faltas.rx = 'Escreva os movimentos da versão RX.';
    setErros(faltas);
    if (faltas.rx) setVersao('rx');
    if (Object.keys(faltas).length) return;
    salvar.mutate(
      { ...e, formato: e.formato.trim() || 'WOD', publicar },
      {
        onSuccess: (w) =>
          mostrar({
            texto: !publicar
              ? 'Rascunho salvo. Os alunos ainda não veem.'
              : w.status === 'publicado'
                ? `WOD de ${nomeDoDia} publicado.`
                : `WOD de ${nomeDoDia} agendado: sai ${rotuloDoDia(publicaEm, agora)} às ${formatarHora(publicaEm)}.`,
            tom: 'sucesso',
          }),
        onError: (err) => mostrar({ texto: textoDoErro(err), tom: 'erro' }),
      },
    );
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        enviar(true);
      }}
      aria-label={`WOD de ${nomeDoDia}, ${formatarData(diaDoWod)}`}
    >
      <Bloco titulo="A · Aquecimento">
        <TextAreaField
          rotulo="A · Aquecimento"
          rows={2}
          value={e.aquecimento}
          maxLength={400}
          placeholder="3 rounds: 250 m bike, 10 PVC pass-through"
          onChange={(ev) => mudar('aquecimento', ev.target.value)}
        />
      </Bloco>
      <Bloco titulo="B · Força">
        <TextAreaField
          rotulo="B · Força (opcional)"
          rows={1}
          value={e.forca}
          maxLength={400}
          placeholder="Deadlift 5 × 5 a 70% do 1RM"
          onChange={(ev) => mudar('forca', ev.target.value)}
        />
      </Bloco>
      <Bloco titulo="C · WOD">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
          C · WOD
        </span>
        <div className="grid grid-cols-2 gap-3">
          <Field
            rotulo="Formato"
            value={e.formato}
            maxLength={60}
            placeholder="AMRAP 14"
            erro={erros.formato}
            onChange={(ev) => mudar('formato', ev.target.value)}
          />
          <Field
            rotulo="Esquema"
            value={e.esquema}
            maxLength={60}
            placeholder="21 · 15 · 9"
            onChange={(ev) => mudar('esquema', ev.target.value)}
          />
        </div>
        <OptionPills
          rotulo="Resultado"
          opcoes={RESULTADOS}
          valor={e.resultado}
          aoMudar={(v) => mudar('resultado', v)}
        />
        {e.resultado === 'tempo' || e.resultado === 'rounds' ? (
          <Field
            rotulo="Cap ou duração (min)"
            inputMode="numeric"
            value={e.capMin ?? ''}
            placeholder="12"
            onChange={(ev) => {
              const n = Number(ev.target.value.replace(/\D/g, '').slice(0, 3));
              mudar('capMin', n >= 1 ? Math.min(n, 120) : null);
            }}
          />
        ) : null}
        <Segmented
          rotulo="Versão"
          opcoes={VERSOES.map((v) => ({ valor: v, rotulo: ROTULO_DA_VERSAO[v] }))}
          valor={versao}
          aoMudar={setVersao}
        />
        <TextAreaField
          key={versao}
          rotulo={`Movimentos · ${ROTULO_DA_VERSAO[versao]}`}
          ajuda="Um movimento por linha."
          rows={4}
          maxLength={400}
          value={e.versoes[versao]}
          erro={versao === 'rx' ? erros.rx : undefined}
          placeholder={'10 wall balls 9/6 kg\n10 box jump-overs 60/50 cm'}
          onChange={(ev) => mudar('versoes', { ...e.versoes, [versao]: ev.target.value })}
        />
      </Bloco>

      <Banner tom="info">
        {jaSaiu ? (
          <>Este dia já está aberto para os alunos: publicar muda na hora.</>
        ) : (
          <>
            Alunos veem a partir de{' '}
            <strong>
              {rotuloDoDia(publicaEm, agora)}, {formatarHora(publicaEm)}
            </strong>{' '}
            (padrão da academia).
          </>
        )}
      </Banner>

      <div className="sticky bottom-[72px] grid grid-cols-[auto_1fr] gap-2 bg-bg py-2">
        <Button
          type="button"
          variante="secundario"
          disabled={salvar.isPending}
          onClick={() => enviar(false)}
        >
          Rascunho
        </Button>
        <Button type="submit" carregando={salvar.isPending}>
          {jaSaiu ? 'PUBLICAR AGORA' : 'AGENDAR PUBLICAÇÃO'}
        </Button>
      </div>
    </form>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section
      aria-label={titulo}
      className="flex flex-col gap-3 rounded-card border border-solid border-border bg-surface p-3"
    >
      {children}
    </section>
  );
}
