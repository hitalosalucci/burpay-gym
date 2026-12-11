'use client';

import { useState, type FormEvent } from 'react';
import type {
  EntradaDeResultado,
  ResultadosDaAula,
  VersaoDoTreino,
  WodDoDia,
} from '@burpay/contracts';
import { lerTempo, textoDaMarca } from '@burpay/contracts/regras';
import {
  Button,
  Carregando,
  EmptyState,
  Field,
  RankList,
  Segmented,
  Skeleton,
  TextAreaField,
  Toggle,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarDiaCurto, formatarHora, formatarTempo } from '@burpay/ui/formatos';
import { useRegistrarResultado, useResultadosDaAula } from '@/data/treinos/treinos.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { lerNumero, mascaraTempo } from '@/lib/mascaras';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { ROTULO_DA_VERSAO } from './treino';
import { comemorarResultado } from '../agenda/comemoracao';

/** /workout/result/[aulaId]: registrar o resultado do WOD e ver a turma. */
export function Resultado({ aulaId }: { aulaId: string }) {
  const r = useResultadosDaAula(aulaId);
  const [editando, setEditando] = useState(false);
  const sobre = r.data
    ? `WOD · ${formatarDiaCurto(r.data.inicio)} ${formatarData(r.data.inicio)} · ${formatarHora(r.data.inicio)}`
    : 'WOD';
  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/workout"
        rotuloVoltar="Voltar para o treino"
        sobre={sobre}
        titulo="Seu resultado"
      />
      {r.isPending ? (
        <Carregando rotulo="Carregando o resultado">
          <Skeleton className="h-11 w-full rounded-ctl" />
          <Skeleton className="h-[52px] w-full rounded-ctl" />
          <Skeleton className="h-[52px] w-full rounded-ctl" />
        </Carregando>
      ) : r.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o resultado."
          erro={r.error}
          refazer={() => void r.refetch()}
        />
      ) : !r.data.wod ? (
        <EmptyState
          tamanho="tela"
          objeto="kettlebell"
          titulo="Esta aula não tem WOD"
          texto="Só dá para registrar resultado em aulas com WOD publicado."
          acao={<Button render={<LinkAcademia href="/workout" />}>VER O TREINO</Button>}
        />
      ) : r.data.meu && !editando ? (
        <Salvo dados={r.data} wod={r.data.wod} aoCorrigir={() => setEditando(true)} />
      ) : (
        <Formulario
          dados={r.data}
          wod={r.data.wod}
          aulaId={aulaId}
          aoSalvar={() => setEditando(false)}
        />
      )}
    </TelaInterna>
  );
}

function Formulario({
  dados,
  wod,
  aulaId,
  aoSalvar,
}: {
  dados: ResultadosDaAula;
  wod: WodDoDia;
  aulaId: string;
  aoSalvar: () => void;
}) {
  const registrar = useRegistrarResultado(aulaId);
  const { mostrar } = useToast();
  const meu = dados.meu;
  const { tipo, capMin, totalReps, movimentoDeCarga } = wod.resultado;
  const principal = wod.blocos[wod.blocos.length - 1]!;
  const [versao, setVersao] = useState<VersaoDoTreino>(meu?.versao ?? 'rx');
  const [cap, setCap] = useState(meu?.capEstourado ?? false);
  const [tempo, setTempo] = useState(meu?.tempoSeg ? formatarTempo(meu.tempoSeg, true) : '');
  const [rounds, setRounds] = useState(meu?.rounds?.toString() ?? '');
  const [reps, setReps] = useState(meu?.reps?.toString() ?? '');
  const [carga, setCarga] = useState(meu?.cargaKg?.toString().replace('.', ',') ?? '');
  const [esforco, setEsforco] = useState(meu?.esforco?.toString() ?? '');
  const [nota, setNota] = useState(meu?.nota ?? '');
  const [erros, setErros] = useState<Record<string, string>>({});

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    const e: Record<string, string> = {};
    const tempoSeg = tipo === 'tempo' && !cap ? lerTempo(tempo) : null;
    if (tipo === 'tempo' && !cap && !tempoSeg) e.tempo = 'Escreva o tempo como 07:42.';
    if (tipo === 'tempo' && cap && lerNumero(reps) === null)
      e.reps = 'Quantas repetições você fez?';
    if (tipo === 'rounds' && lerNumero(rounds) === null) e.rounds = 'Quantos rounds completos?';
    if (tipo === 'reps' && lerNumero(reps) === null) e.reps = 'Quantas repetições?';
    if (tipo === 'carga' && !lerNumero(carga)) e.carga = 'Qual foi a carga?';
    const esf = lerNumero(esforco);
    if (esf !== null && (esf < 1 || esf > 10 || !Number.isInteger(esf))) e.esforco = 'De 1 a 10.';
    setErros(e);
    if (Object.keys(e).length) return;
    const entrada: EntradaDeResultado = {
      versao,
      capEstourado: tipo === 'tempo' && cap,
      tempoSeg,
      rounds: tipo === 'rounds' ? lerNumero(rounds) : null,
      reps:
        (tipo === 'tempo' && cap) || tipo === 'rounds' || tipo === 'reps'
          ? (lerNumero(reps) ?? 0)
          : null,
      cargaKg: lerNumero(carga),
      esforco: esf,
      nota: nota.trim(),
    };
    try {
      await registrar.mutateAsync(entrada);
      comemorarResultado(wod.benchmark ? `${wod.benchmark} · ${wod.formato}` : wod.formato);
      aoSalvar();
    } catch (err) {
      mostrar({ texto: textoDoErro(err), tom: 'erro' });
    }
  }

  return (
    <form noValidate onSubmit={(ev) => void enviar(ev)} className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-[12px] font-semibold tracking-[1px] text-secondary">
          {wod.formato}
        </span>
        <span className="text-[15px] text-text-muted">
          {principal.esquema} · {(principal.versoes?.rx ?? []).join(' · ')}
        </span>
      </div>
      <Segmented
        rotulo="Versão"
        valor={versao}
        aoMudar={setVersao}
        opcoes={(['rx', 'scaled', 'iniciante'] as const).map((v) => ({
          valor: v,
          rotulo: ROTULO_DA_VERSAO[v],
        }))}
      />
      {tipo === 'tempo' && capMin ? (
        <Toggle rotulo={`Estourou o cap de ${capMin} min`} checked={cap} aoMudar={setCap} />
      ) : null}
      {tipo === 'tempo' && !cap ? (
        <Field
          rotulo="Tempo"
          inputMode="numeric"
          placeholder="07:42"
          value={tempo}
          onChange={(ev) => setTempo(mascaraTempo(ev.target.value))}
          erro={erros.tempo}
          className="[&_input]:font-display [&_input]:text-[28px] [&_input]:font-bold"
        />
      ) : null}
      {tipo === 'tempo' && cap ? (
        <Field
          rotulo={`Repetições feitas em ${capMin} min`}
          inputMode="numeric"
          value={reps}
          onChange={(ev) => setReps(ev.target.value.replace(/\D/g, ''))}
          ajuda={totalReps ? `de ${totalReps} repetições` : undefined}
          erro={erros.reps}
        />
      ) : null}
      {tipo === 'rounds' ? (
        <div className="grid grid-cols-2 gap-2.5">
          <Field
            rotulo="Rounds"
            inputMode="numeric"
            value={rounds}
            onChange={(ev) => setRounds(ev.target.value.replace(/\D/g, ''))}
            erro={erros.rounds}
          />
          <Field
            rotulo="Repetições a mais"
            inputMode="numeric"
            value={reps}
            onChange={(ev) => setReps(ev.target.value.replace(/\D/g, ''))}
          />
        </div>
      ) : null}
      {tipo === 'reps' ? (
        <Field
          rotulo="Repetições"
          inputMode="numeric"
          value={reps}
          onChange={(ev) => setReps(ev.target.value.replace(/\D/g, ''))}
          erro={erros.reps}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-2.5">
        {movimentoDeCarga ? (
          <Field
            rotulo={`Carga · ${movimentoDeCarga}`}
            inputMode="decimal"
            placeholder="kg"
            value={carga}
            onChange={(ev) => setCarga(ev.target.value.replace(/[^\d,.]/g, ''))}
            erro={erros.carga}
          />
        ) : null}
        <Field
          rotulo="Esforço (1 a 10)"
          inputMode="numeric"
          value={esforco}
          onChange={(ev) => setEsforco(ev.target.value.replace(/\D/g, '').slice(0, 2))}
          erro={erros.esforco}
        />
      </div>
      <TextAreaField
        rotulo={
          <>
            Nota para você <span className="font-normal text-text-muted">(só você vê)</span>
          </>
        }
        rows={2}
        maxLength={280}
        value={nota}
        onChange={(ev) => setNota(ev.target.value)}
      />
      <Button type="submit" bloco className="mt-auto" carregando={registrar.isPending}>
        SALVAR RESULTADO
      </Button>
    </form>
  );
}

function Salvo({
  dados,
  wod,
  aoCorrigir,
}: {
  dados: ResultadosDaAula;
  wod: WodDoDia;
  aoCorrigir: () => void;
}) {
  const meu = dados.meu!;
  const marca = textoDaMarca(meu, wod);
  const rec = dados.recorde;
  const valorAtual = meu.tempoSeg ?? meu.rounds;
  let comparacao = ROTULO_DA_VERSAO[meu.versao];
  if (rec?.novo && rec.anterior !== null && rec.anteriorEm && valorAtual !== null) {
    const diff = Math.abs(rec.anterior - valorAtual);
    const quando = formatarData(`${rec.anteriorEm}T12:00:00-03:00`);
    comparacao +=
      wod.resultado.tipo === 'tempo'
        ? ` · ${diff} s mais rápido que em ${quando} (${formatarTempo(rec.anterior, true)})`
        : ` · ${diff} a mais que em ${quando}`;
  }
  const hora = formatarHora(dados.inicio);
  return (
    <div className="flex flex-1 flex-col gap-4">
      <section className="flex flex-col gap-1 pt-2">
        <span
          className={
            rec?.novo
              ? 'text-[12px] font-semibold tracking-[1px] text-accent-ink'
              : 'text-[12px] font-semibold tracking-[1px] text-text-muted'
          }
        >
          {rec?.novo ? 'RECORDE PESSOAL' : 'RESULTADO SALVO'}
        </span>
        <span className="font-display text-[88px] leading-[.85] font-extrabold tabular-nums">
          {marca}
        </span>
        <span className="text-[14px] text-text-muted">{comparacao}</span>
      </section>
      {dados.turma.length ? (
        <section
          aria-label={`Turma das ${hora}`}
          className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface px-4 py-3"
        >
          <span className="font-display text-[18px] font-bold">
            TURMA DAS {hora} · {ROTULO_DA_VERSAO[meu.versao].toUpperCase()}
          </span>
          <RankList
            rotulo={`Turma das ${hora}`}
            tamanhoDoValor="medio"
            linhas={dados.turma.map((l) => ({
              posicao: l.posicao,
              nome: l.nome,
              valor: l.marca,
              voce: l.voce,
            }))}
          />
        </section>
      ) : null}
      <div className="mt-auto flex flex-col gap-2">
        <Button bloco render={<LinkAcademia href="/progress/records" />}>
          VER MEUS RECORDES
        </Button>
        <Button bloco variante="fantasma" onClick={aoCorrigir}>
          Corrigir resultado
        </Button>
      </div>
    </div>
  );
}
