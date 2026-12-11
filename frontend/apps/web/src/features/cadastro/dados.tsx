'use client';

import { useState, type FormEvent } from 'react';
import {
  DadosPessoais,
  type CampoExtra,
  type FormularioCadastro,
  type RespostaExtra,
} from '@burpay/contracts';
import {
  Banner,
  Button,
  Checkbox,
  Field,
  OptionPills,
  TextAreaField,
  entrada,
  rotuloDeCampo,
} from '@burpay/ui';
import { useFormularioCadastro } from '@/data/cadastro/cadastro.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { dataParaIso, isoParaData, mascaraCelular, mascaraCpf, mascaraData } from '@/lib/mascaras';
import { textoDoErro } from '@/lib/erros';
import { TelaDoPasso, TituloDoPasso, useFluxoDoCadastro, usePrecisaDeConta } from './fluxo';

type Erros = Record<string, string | undefined>;

function CampoDaAcademia({
  campo,
  valor,
  aoMudar,
  erro,
}: {
  campo: CampoExtra;
  valor: RespostaExtra | undefined;
  aoMudar: (v: RespostaExtra) => void;
  erro?: string;
}) {
  const opcional = campo.obrigatorio ? null : (
    <span className="font-normal text-text-muted"> (opcional)</span>
  );
  switch (campo.tipo) {
    case 'escolha':
      return (
        <OptionPills
          rotulo={campo.rotulo}
          valor={typeof valor === 'string' ? valor : null}
          aoMudar={aoMudar}
          layout={campo.opcoes.every((o) => o.length <= 3) ? 'faixa' : 'quebra'}
          opcoes={campo.opcoes.map((o) => ({ valor: o, rotulo: o }))}
          erro={erro}
        />
      );
    case 'sim_nao':
      return (
        <OptionPills
          rotulo={campo.rotulo}
          layout="faixa"
          valor={valor === true ? 'sim' : valor === false ? 'nao' : null}
          aoMudar={(v) => aoMudar(v === 'sim')}
          opcoes={[
            { valor: 'nao', rotulo: 'Não' },
            { valor: 'sim', rotulo: 'Sim' },
          ]}
          erro={erro}
        />
      );
    case 'multipla': {
      const marcadas = Array.isArray(valor) ? valor : [];
      return (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-[15px] font-semibold">
            {campo.rotulo}
            {opcional}
          </legend>
          {campo.opcoes.map((o) => (
            <Checkbox
              key={o}
              checked={marcadas.includes(o)}
              aoMudar={(m) => aoMudar(m ? [...marcadas, o] : marcadas.filter((x) => x !== o))}
            >
              {o}
            </Checkbox>
          ))}
          {erro ? <p className="m-0 text-caption font-semibold text-danger">{erro}</p> : null}
        </fieldset>
      );
    }
    case 'texto_longo':
      return (
        <TextAreaField
          rotulo={
            <>
              {campo.rotulo}
              {opcional}
            </>
          }
          rows={2}
          value={typeof valor === 'string' ? valor : ''}
          onChange={(e) => aoMudar(e.target.value)}
          erro={erro}
          ajuda={campo.ajuda}
        />
      );
    default:
      return (
        <Field
          rotulo={campo.rotulo}
          inputMode={campo.tipo === 'numero' ? 'numeric' : undefined}
          value={typeof valor === 'string' ? valor : ''}
          onChange={(e) => aoMudar(e.target.value)}
          erro={erro}
          ajuda={campo.ajuda}
        />
      );
  }
}

/** Passo 3: nascimento, CPF, contato de emergência e as perguntas da academia. */
export function Dados() {
  const temConta = usePrecisaDeConta();
  const fluxo = useFluxoDoCadastro();
  const formulario = useFormularioCadastro();
  return (
    <TelaDoPasso
      passo="dados"
      voltar="/sign-up/account"
      carregando={!temConta || fluxo.carregando || formulario.isPending}
    >
      {formulario.isError ? (
        <Banner
          tom="perigo"
          titulo="Não deu para abrir as perguntas."
          acao={
            <Button variante="secundario" tamanho="pequeno" onClick={() => formulario.refetch()}>
              Tentar de novo
            </Button>
          }
        >
          {textoDoErro(formulario.error)}
        </Banner>
      ) : formulario.data ? (
        <FormularioDeDados f={formulario.data} />
      ) : null}
    </TelaDoPasso>
  );
}

function FormularioDeDados({ f }: { f: FormularioCadastro }) {
  const { academia } = useAcademiaAtual();
  const fluxo = useFluxoDoCadastro();
  const salvo = fluxo.rascunho.dados;
  const [nascimento, setNascimento] = useState(isoParaData(salvo?.nascimento));
  const [cpf, setCpf] = useState(salvo ? mascaraCpf(salvo.cpf) : '');
  const [contato, setContato] = useState(salvo?.emergencia?.nome ?? '');
  const [celContato, setCelContato] = useState(
    salvo?.emergencia ? mascaraCelular(salvo.emergencia.celular) : '',
  );
  const [respostas, setRespostas] = useState<Record<string, RespostaExtra>>(salvo?.respostas ?? {});
  const [erros, setErros] = useState<Erros>({});

  async function continuar(e: FormEvent) {
    e.preventDefault();
    const novos: Erros = {};
    const iso = nascimento ? dataParaIso(nascimento) : null;
    if (f.pedirNascimento && !iso) novos.nascimento = 'Use dia/mês/ano: 14/03/1994.';
    if (
      f.pedirContatoEmergencia &&
      (contato.trim().length < 2 || celContato.replace(/\D/g, '').length < 10)
    ) {
      novos.emergencia = 'Diga quem avisar e o celular com DDD.';
    }
    for (const c of f.campos) {
      const v = respostas[c.id];
      const vazio = v === undefined || v === '' || (Array.isArray(v) && v.length === 0);
      if (c.obrigatorio && vazio) novos[c.id] = 'Responda para seguir.';
    }
    const r = DadosPessoais.safeParse({
      nascimento: iso,
      cpf,
      emergencia: f.pedirContatoEmergencia ? { nome: contato, celular: celContato } : null,
      respostas,
    });
    if (!r.success) {
      for (const i of r.error.issues) if (i.path[0] === 'cpf') novos.cpf = i.message;
    }
    setErros(novos);
    if (Object.keys(novos).length || !r.success) return;
    await fluxo.seguir({ dados: r.data }, 'meta');
  }

  const doBox = academia.tipo === 'box' ? 'do box' : 'da academia';

  return (
    <form noValidate onSubmit={continuar} className="flex flex-col gap-4">
      <TituloDoPasso linhas={['Para o coach', 'te conhecer']} />
      <div className="grid grid-cols-2 gap-2.5">
        {f.pedirNascimento ? (
          <Field
            rotulo="Nascimento"
            inputMode="numeric"
            autoComplete="bday"
            placeholder="dd/mm/aaaa"
            value={nascimento}
            onChange={(e) => setNascimento(mascaraData(e.target.value))}
            erro={erros.nascimento}
          />
        ) : null}
        <Field
          rotulo="CPF"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(e) => setCpf(mascaraCpf(e.target.value))}
          erro={erros.cpf}
          className={f.pedirNascimento ? undefined : 'col-span-2'}
        />
      </div>
      {f.pedirContatoEmergencia ? (
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className={`${rotuloDeCampo} mb-2 p-0`}>Contato de emergência</legend>
          <input
            aria-label="Nome do contato"
            placeholder="Nome · parentesco"
            value={contato}
            onChange={(e) => setContato(e.target.value)}
            aria-invalid={erros.emergencia ? true : undefined}
            className={entrada}
          />
          <input
            aria-label="Celular do contato"
            inputMode="tel"
            placeholder="(11) 99123-0045"
            value={celContato}
            onChange={(e) => setCelContato(mascaraCelular(e.target.value))}
            aria-invalid={erros.emergencia ? true : undefined}
            className={entrada}
          />
          {erros.emergencia ? (
            <p className="m-0 text-caption font-semibold text-danger">{erros.emergencia}</p>
          ) : null}
        </fieldset>
      ) : null}
      {f.campos.length ? (
        <section
          aria-label={`Perguntas da ${academia.marca.nome}`}
          className="flex flex-col gap-3.5 rounded-card border border-solid border-border bg-surface p-4"
        >
          <p className="m-0 flex items-center gap-2">
            <span className="font-display text-[20px] font-bold uppercase">
              Perguntas da {academia.marca.nomeCurto}
            </span>
            <span className="inline-flex h-[22px] items-center rounded-ctl border border-solid border-border-strong px-2 text-[11px] font-semibold text-text-muted">
              {doBox}
            </span>
          </p>
          {f.campos.map((c) => (
            <CampoDaAcademia
              key={c.id}
              campo={c}
              valor={respostas[c.id]}
              aoMudar={(v) => setRespostas((r) => ({ ...r, [c.id]: v }))}
              erro={erros[c.id]}
            />
          ))}
        </section>
      ) : null}
      <Button type="submit" bloco carregando={fluxo.salvando}>
        CONTINUAR
      </Button>
    </form>
  );
}
