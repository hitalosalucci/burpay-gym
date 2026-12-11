'use client';

import { useState } from 'react';
import { CadastroNoBalcao, type ConviteDoBalcao } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  Field,
  OptionPills,
  RadioCards,
  Skeleton,
  useToast,
} from '@burpay/ui';
import {
  formatarDiaCurto,
  formatarHora,
  formatarPreco,
  formatarData,
  nomeCurto,
  rotuloDoDia,
} from '@burpay/ui/formatos';
import { Check, Compartilhar, Copiar } from '@burpay/ui/icones';
import { useAgendaDoProfessor, useConvidar } from '@/data/equipe/equipe.hooks';
import { useVitrineDePlanos } from '@/data/planos/planos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { mascaraCelular } from '@/lib/mascaras';
import { codigoDoErro, textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { nomeDaModalidade } from './apresentacao';
import { maiuscula } from './hoje';

const SEM_PLANO = 'app';
const SEM_AULA = 'nenhuma';

/**
 * /front-desk/sign-up: o básico no balcão e o convite pelo WhatsApp (quadro recepcao/Cadastro).
 * O aluno termina pelo celular: confirma o número, responde saúde e termos e paga.
 */
export function CadastroNoBalcaoTela() {
  const [convite, setConvite] = useState<ConviteDoBalcao | null>(null);
  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/front-desk"
        rotuloVoltar="Voltar para o balcão"
        sobre="Recepção"
        titulo="Novo aluno"
      />
      {convite ? (
        <ConviteEnviado c={convite} aoNovo={() => setConvite(null)} />
      ) : (
        <Formulario aoEnviar={setConvite} />
      )}
    </TelaInterna>
  );
}

function Formulario({ aoEnviar }: { aoEnviar: (c: ConviteDoBalcao) => void }) {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const planos = useVitrineDePlanos();
  const agenda = useAgendaDoProfessor(diaISO(agora));
  const convidar = useConvidar();
  const [nome, setNome] = useState('');
  const [celular, setCelular] = useState('');
  const [plano, setPlano] = useState<string>(SEM_PLANO);
  const [aula, setAula] = useState<string>(SEM_AULA);
  const [erros, setErros] = useState<{ nome?: string; celular?: string }>({});

  const proximas = (agenda.data ?? [])
    .flatMap((d) => d.aulas)
    .filter(
      (a) =>
        Date.parse(a.inicio) > agora.getTime() + 30 * 60_000 &&
        (a.capacidade === null || a.ocupadas < a.capacidade),
    )
    .slice(0, 6);

  const enviar = () => {
    const pedido = {
      nome: nome.trim(),
      celular: celular.replace(/\D/g, ''),
      planoId: plano === SEM_PLANO ? null : plano,
      aulaId: aula === SEM_AULA ? null : aula,
    };
    const r = CadastroNoBalcao.safeParse(pedido);
    if (!r.success) {
      const com = (campo: string) => r.error.issues.find((i) => i.path[0] === campo)?.message;
      setErros({
        nome: com('nome'),
        celular: com('celular') ? 'Celular com DDD: (11) 98765-4321.' : undefined,
      });
      return;
    }
    if (pedido.nome.split(/\s+/).length < 2) {
      setErros({ nome: 'Escreva o nome e o sobrenome.' });
      return;
    }
    setErros({});
    convidar.mutate(r.data, { onSuccess: aoEnviar });
  };

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        enviar();
      }}
    >
      <p className="m-0 text-[14px] leading-[1.45] text-text-muted">
        Preencha o básico no balcão. O aluno termina pelo celular: confirma o número, responde saúde
        e termos e paga.
      </p>
      <Field
        rotulo="Nome"
        autoComplete="off"
        value={nome}
        maxLength={80}
        placeholder="Nome e sobrenome"
        erro={erros.nome}
        onChange={(e) => setNome(e.target.value)}
      />
      <Field
        rotulo="Celular"
        inputMode="tel"
        autoComplete="off"
        value={celular}
        placeholder="(11) 98765-4321"
        erro={erros.celular}
        onChange={(e) => setCelular(mascaraCelular(e.target.value))}
      />
      {planos.isPending ? (
        <Carregando rotulo="Carregando os planos">
          <Skeleton className="h-40 w-full rounded-card" />
        </Carregando>
      ) : planos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os planos."
          erro={planos.error}
          refazer={() => void planos.refetch()}
        />
      ) : (
        <RadioCards
          rotulo="Plano"
          valor={plano}
          aoMudar={setPlano}
          opcoes={[
            ...planos.data.map((p) => {
              const mensal = p.precos.find((x) => x.periodo === 'mensal') ?? p.precos[0]!;
              return {
                valor: p.id,
                titulo: `${p.nome} · mensal`,
                lado: formatarPreco(mensal.totalCentavos),
              };
            }),
            { valor: SEM_PLANO, titulo: 'O aluno escolhe no app' },
          ]}
        />
      )}
      {agenda.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : proximas.length ? (
        <OptionPills
          rotulo="Primeira aula"
          valor={aula}
          aoMudar={setAula}
          opcoes={[
            { valor: SEM_AULA, rotulo: 'Sem aula marcada' },
            ...proximas.map((a) => {
              const vagas = a.capacidade === null ? null : a.capacidade - a.ocupadas;
              return {
                valor: a.id,
                rotulo: `${rotuloDoDia(a.inicio, agora) === 'hoje' ? 'Hoje' : maiuscula(formatarDiaCurto(a.inicio).toLowerCase())} ${formatarHora(a.inicio)} · ${nomeDaModalidade(academia, a.modalidadeId)}${vagas !== null && vagas <= 3 ? ` (${vagas === 1 ? '1 vaga' : `${vagas} vagas`})` : ''}`,
              };
            }),
          ]}
        />
      ) : null}
      {convidar.isError ? (
        <Banner tom="perigo" anunciar>
          {codigoDoErro(convidar.error) === 'CELULAR_JA_CADASTRADO'
            ? 'Esse celular já tem conta aqui. Busque a pessoa em Alunos.'
            : textoDoErro(convidar.error)}
        </Banner>
      ) : null}
      <div className="sticky bottom-0 mt-auto bg-bg pt-2 pb-1">
        <Button type="submit" bloco carregando={convidar.isPending}>
          CRIAR CONVITE
        </Button>
      </div>
    </form>
  );
}

const PASSOS = ['Dados do balcão', 'Confirmar celular', 'Saúde e termos', 'Pagamento'];

function ConviteEnviado({ c, aoNovo }: { c: ConviteDoBalcao; aoNovo: () => void }) {
  const { academia } = useAcademiaAtual();
  const rota = useRotaDaAcademia();
  const agora = useAgora();
  const { mostrar } = useToast();
  const primeiro = nomeCurto(c.nome).split(' ')[0]!;
  const link = `${typeof window === 'undefined' ? '' : window.location.origin}${rota(c.link)}`;
  const texto = `Oi, ${primeiro}! Seu convite da ${academia.marca.nomeCurto}: ${link}`;
  const whatsapp = `https://wa.me/55${c.celular}?text=${encodeURIComponent(texto)}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      mostrar({ texto: 'Link copiado.', tom: 'sucesso' });
    } catch {
      mostrar({ texto: 'Não deu para copiar. Selecione o link e copie.', tom: 'erro' });
    }
  };
  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: academia.marca.nomeCurto, text: texto });
      } catch {
        // a pessoa fechou a folha de compartilhar
      }
    } else void copiar();
  };

  return (
    <section className="flex flex-col gap-4" aria-live="polite">
      <h2 className="m-0 font-display text-[48px] leading-[.95] font-extrabold uppercase">
        Convite
        <br />
        <span className="text-accent-ink">pronto</span>
      </h2>
      <p className="m-0 text-[15px] leading-[1.45]">
        Mande o link para {primeiro} no WhatsApp.
        {c.aula
          ? ` A vaga de ${rotuloDoDia(c.aula.inicio, agora)}, ${formatarHora(c.aula.inicio)}, está guardada.`
          : ''}
      </p>
      <Button
        bloco
        render={
          <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Mandar no WhatsApp" />
        }
      >
        MANDAR NO WHATSAPP
      </Button>
      <section
        aria-label="Link do convite"
        className="flex flex-col gap-2 rounded-card border border-solid border-border bg-surface p-3"
      >
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
          Link do convite · vale até {formatarData(c.validoAte)}
        </span>
        <span className="font-mono text-[15px] break-all">{link.replace(/^https?:\/\//, '')}</span>
        <div className="grid grid-cols-2 gap-2">
          <Button variante="secundario" tamanho="pequeno" onClick={() => void copiar()}>
            <Copiar tamanho={18} /> Copiar link
          </Button>
          <Button variante="secundario" tamanho="pequeno" onClick={() => void compartilhar()}>
            <Compartilhar tamanho={18} /> Compartilhar
          </Button>
        </div>
      </section>
      <ol className="m-0 flex list-none flex-col gap-2 p-0" aria-label="Passos do cadastro">
        {PASSOS.map((p, i) => (
          <li key={p} className="flex items-center gap-2.5 text-[14px]">
            <span
              className={
                i === 0
                  ? 'flex size-6 items-center justify-center rounded-full bg-accent text-on-accent'
                  : 'size-6 rounded-full border border-solid border-border-strong'
              }
            >
              {i === 0 ? <Check tamanho={14} espessura={3} /> : null}
            </span>
            <span className={i === 0 ? 'font-semibold' : 'text-text-muted'}>
              {p}
              {i === 0 ? '' : ` · ${primeiro} faz no app`}
            </span>
          </li>
        ))}
      </ol>
      <Button variante="secundario" onClick={aoNovo}>
        Cadastrar outra pessoa
      </Button>
    </section>
  );
}
