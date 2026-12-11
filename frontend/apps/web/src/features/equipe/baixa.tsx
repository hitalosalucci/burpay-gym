'use client';

import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import type { CobrancaNoBalcao, FormaNoBalcao, Recibo } from '@burpay/contracts';
import {
  Avatar,
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  RadioCards,
  Skeleton,
  StatusChip,
  cn,
} from '@burpay/ui';
import {
  formatarData,
  formatarHora,
  formatarReais,
  nomeCurto,
  rotuloDoDia,
} from '@burpay/ui/formatos';
import { Cadeado, CheckCirculo, SetaDireita } from '@burpay/ui/icones';
import { useCobrancasNoBalcao, useDarBaixa } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { codigoDoErro, textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { CascaDaEquipe } from './casca';

export const ROTULO_DA_FORMA: Record<FormaNoBalcao, string> = {
  dinheiro: 'Dinheiro',
  maquininha: 'Cartão na maquininha',
  'pix-conta': 'Pix na conta da academia',
  transferencia: 'Transferência',
};

/** "28900" a partir de "R$ 289,00" ou "289". */
function lerReais(s: string): number | null {
  const limpo = s.replace(/[^\d,]/g, '');
  if (!limpo) return null;
  const [inteiro, frac = ''] = limpo.split(',');
  return Number(inteiro || '0') * 100 + Number((frac + '00').slice(0, 2));
}

/**
 * /front-desk/payment: mensalidades em aberto e a baixa manual (quadro recepcao/Baixa).
 * `?student=` abre a cobrança de alguém; sem ele, a lista de quem deve.
 */
export function BaixaNoBalcao() {
  const [aluno, setAluno] = useQueryState('student', parseAsString);
  const cobrancas = useCobrancasNoBalcao();
  const [recibo, setRecibo] = useState<Recibo | null>(null);
  const escolhida = cobrancas.data?.find((c) => c.contaId === aluno);

  if (recibo) {
    return (
      <TelaInterna>
        <TopoDaTela
          voltar="/front-desk"
          rotuloVoltar="Voltar para o balcão"
          sobre="Receber no balcão"
          titulo={recibo.nome}
        />
        <ReciboDaBaixa
          r={recibo}
          aoVoltar={() => {
            setRecibo(null);
            void setAluno(null);
          }}
        />
      </TelaInterna>
    );
  }

  if (aluno) {
    return (
      <TelaInterna>
        <TopoDaTela
          voltar="/front-desk/payment"
          rotuloVoltar="Voltar para cobranças"
          sobre="Receber no balcão"
          titulo={escolhida?.nome ?? 'Cobrança'}
        />
        {cobrancas.isPending ? (
          <Carregando rotulo="Carregando a cobrança">
            <Skeleton className="h-32 w-full rounded-card" />
            <Skeleton className="h-48 w-full rounded-card" />
          </Carregando>
        ) : cobrancas.isError ? (
          <ErroDaTela
            titulo="Não deu para abrir a cobrança."
            erro={cobrancas.error}
            refazer={() => void cobrancas.refetch()}
          />
        ) : !escolhida ? (
          <EmptyState
            objeto="cone"
            titulo="Nada em aberto"
            texto="Essa pessoa está em dia. Confira a lista de cobranças."
            acao={<Button onClick={() => void setAluno(null)}>VER COBRANÇAS</Button>}
          />
        ) : (
          <FormularioDeBaixa c={escolhida} aoConcluir={setRecibo} />
        )}
      </TelaInterna>
    );
  }

  return (
    <CascaDaEquipe aba="cobrancas">
      <header className="flex flex-col gap-0.5">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
          Receber no balcão
        </span>
        <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">
          Cobranças
        </h1>
      </header>
      {cobrancas.isPending ? (
        <Carregando rotulo="Carregando as cobranças">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </Carregando>
      ) : cobrancas.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir as cobranças."
          erro={cobrancas.error}
          refazer={() => void cobrancas.refetch()}
        />
      ) : !cobrancas.data.length ? (
        <EmptyState
          objeto="anilha"
          titulo="Ninguém em atraso"
          texto="Todas as mensalidades estão em dia. Bom trabalho."
          acao={<Button render={<LinkAcademia href="/front-desk" />}>VOLTAR PARA O BALCÃO</Button>}
        />
      ) : (
        <>
          <p className="m-0 text-[14px] text-text-muted">
            {cobrancas.data.length === 1
              ? '1 mensalidade em aberto.'
              : `${cobrancas.data.length} mensalidades em aberto.`}{' '}
            Toque para receber.
          </p>
          <ul className="m-0 list-none p-0" aria-label="Mensalidades em aberto">
            {cobrancas.data.map((c) => (
              <li key={c.contaId}>
                <button
                  type="button"
                  onClick={() => void setAluno(c.contaId)}
                  className="flex min-h-16 w-full cursor-pointer items-center gap-2.5 border-0 border-t border-solid border-border bg-transparent py-2 text-left font-body text-text"
                >
                  <Avatar nome={c.nome} iniciais={c.iniciais} cor={c.corAvatar} tamanho={36} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-semibold">{c.nome}</span>
                    <span
                      className={cn(
                        'truncate text-[12px]',
                        c.bloqueado ? 'text-danger' : 'text-warning',
                      )}
                    >
                      {c.bloqueado ? 'Bloqueado' : 'Em atraso'} ·{' '}
                      {c.diasDeAtraso === 1 ? '1 dia' : `${c.diasDeAtraso} dias`}
                    </span>
                  </span>
                  <span className="font-display text-[18px] font-bold tabular-nums">
                    {formatarReais(c.centavos)}
                  </span>
                  <SetaDireita tamanho={16} className="text-text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </CascaDaEquipe>
  );
}

function FormularioDeBaixa({
  c,
  aoConcluir,
}: {
  c: CobrancaNoBalcao;
  aoConcluir: (r: Recibo) => void;
}) {
  const sessao = useSessao().data;
  const agora = useAgora();
  const baixa = useDarBaixa();
  const [forma, setForma] = useState<FormaNoBalcao | null>(null);
  const [valor, setValor] = useState(formatarReais(c.centavos));
  const [obs, setObs] = useState('');
  const [erros, setErros] = useState<{ forma?: string; valor?: string }>({});

  const enviar = () => {
    const centavos = lerReais(valor);
    const e: typeof erros = {};
    if (!forma) e.forma = 'Escolha como o aluno pagou.';
    if (!centavos || centavos < c.centavos) {
      e.valor = `O valor precisa cobrir ${formatarReais(c.centavos)}.`;
    }
    setErros(e);
    if (Object.keys(e).length || !forma || !centavos) return;
    baixa.mutate(
      { contaId: c.contaId, forma, centavos, observacao: obs.trim() },
      { onSuccess: aoConcluir },
    );
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(ev) => {
        ev.preventDefault();
        enviar();
      }}
    >
      <section
        aria-label="Em aberto"
        className={cn(
          'flex flex-col gap-1 rounded-card border border-solid bg-surface p-3',
          c.bloqueado ? 'border-danger' : 'border-warning',
        )}
      >
        <span className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'text-[12px] font-semibold tracking-[1px] uppercase',
              c.bloqueado ? 'text-danger' : 'text-warning',
            )}
          >
            Em atraso · {c.diasDeAtraso === 1 ? '1 dia' : `${c.diasDeAtraso} dias`}
          </span>
          {c.bloqueado ? (
            <StatusChip tom="bloqueio" icone={<Cadeado tamanho={14} />}>
              Bloqueado
            </StatusChip>
          ) : null}
        </span>
        <span className="font-display text-[40px] leading-none font-extrabold tabular-nums">
          {formatarReais(c.centavos)}
        </span>
        <span className="text-[13px] leading-[1.4] text-text-muted">
          {c.plano} · venceu em {formatarData(`${c.venceuEm}T12:00:00-03:00`)}.
          {c.historico ? ` ${c.historico}` : ''}
        </span>
      </section>

      <RadioCards
        rotulo="Como o aluno pagou"
        valor={forma}
        aoMudar={(v) => {
          setForma(v);
          setErros((x) => ({ ...x, forma: undefined }));
        }}
        opcoes={(Object.keys(ROTULO_DA_FORMA) as FormaNoBalcao[]).map((f) => ({
          valor: f,
          titulo: ROTULO_DA_FORMA[f],
        }))}
      />
      {erros.forma ? (
        <p className="m-0 text-[13px] text-danger" role="alert">
          {erros.forma}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Field
          rotulo="Valor"
          inputMode="decimal"
          value={valor}
          erro={erros.valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <Field rotulo="Data" value={`Hoje, ${formatarData(agora)}`} readOnly />
      </div>
      <Field
        rotulo="Observação (opcional)"
        value={obs}
        maxLength={140}
        placeholder="Pagou na maquininha do balcão"
        onChange={(e) => setObs(e.target.value)}
      />
      {baixa.isError ? (
        <Banner tom="perigo" anunciar>
          {codigoDoErro(baixa.error) === 'NAO_ENCONTRADO'
            ? 'Essa mensalidade já foi paga. Volte para a lista.'
            : textoDoErro(baixa.error)}
        </Banner>
      ) : null}
      <div className="sticky bottom-0 mt-auto flex flex-col gap-1.5 bg-bg pt-2 pb-1">
        <Button type="submit" bloco carregando={baixa.isPending}>
          DAR BAIXA · {formatarReais(lerReais(valor) ?? c.centavos)}
        </Button>
        <span className="text-center text-[12px] text-text-muted">
          Fica no histórico com seu nome, {sessao?.apelido}.
        </span>
      </div>
    </form>
  );
}

function ReciboDaBaixa({ r, aoVoltar }: { r: Recibo; aoVoltar: () => void }) {
  const agora = useAgora();
  const primeiro = nomeCurto(r.nome).split(' ')[0]!;
  const linhas: [string, string][] = [
    ['Aluno', r.nome],
    ['Referente a', r.referente],
    ['Forma', ROTULO_DA_FORMA[r.forma]],
    ['Valor', formatarReais(r.centavos)],
    [
      'Registrado por',
      `${r.registradoPor} · ${rotuloDoDia(r.registradoEm, agora)}, ${formatarHora(r.registradoEm)}`,
    ],
  ];
  return (
    <section className="flex flex-col gap-4">
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-card border border-solid border-success bg-surface p-3"
      >
        <CheckCirculo tamanho={24} className="shrink-0 text-success" />
        <span className="text-[15px] leading-[1.4]">
          <strong>Pagamento registrado.</strong> O check-in de {primeiro} já está liberado.
        </span>
      </div>
      <dl
        aria-label="Recibo"
        className="m-0 rounded-card border border-solid border-border bg-surface px-3"
      >
        {linhas.map(([k, v], i) => (
          <div
            key={k}
            className={cn(
              'flex min-h-11 items-center justify-between gap-3 py-2 text-[14px]',
              i > 0 && 'border-t border-solid border-border',
            )}
          >
            <dt className="text-text-muted">{k}</dt>
            <dd className="m-0 text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
        {primeiro} recebe o recibo por e-mail.
        {r.proximaCobranca
          ? ` A próxima cobrança volta para o app em ${formatarData(`${r.proximaCobranca}T12:00:00-03:00`)}.`
          : ''}
      </p>
      <Button onClick={aoVoltar}>VER OUTRAS COBRANÇAS</Button>
      <Button variante="secundario" render={<LinkAcademia href="/front-desk" />}>
        Voltar para o balcão
      </Button>
    </section>
  );
}
