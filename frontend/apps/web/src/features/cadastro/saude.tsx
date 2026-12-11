'use client';

import { useRef, useState } from 'react';
import { Banner, Button, Checkbox, OptionPills, useToast } from '@burpay/ui';
import { Alerta } from '@burpay/ui/icones';
import { useFormularioCadastro } from '@/data/cadastro/cadastro.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { TelaDoPasso, TituloDoPasso, useFluxoDoCadastro, usePrecisaDeConta } from './fluxo';

/** Questionário de prontidão (PAR-Q), na ordem do protótipo. */
export const PERGUNTAS_DE_SAUDE = [
  'Algum médico já disse que você tem problema no coração?',
  'Sente dor no peito quando faz esforço físico?',
  'Já desmaiou ou perdeu o equilíbrio por tontura?',
  'Tem problema em osso ou articulação que piora com exercício?',
] as const;

/** Passo 5: saúde (quando a academia pede) e aceite dos termos. */
export function Saude() {
  const temConta = usePrecisaDeConta();
  const fluxo = useFluxoDoCadastro();
  const formulario = useFormularioCadastro();
  return (
    <TelaDoPasso
      passo="saude"
      voltar="/cadastro/meta"
      carregando={!temConta || fluxo.carregando || formulario.isPending}
    >
      <FormularioDeSaude pedirSaude={formulario.data?.pedirSaude ?? true} />
    </TelaDoPasso>
  );
}

function FormularioDeSaude({ pedirSaude }: { pedirSaude: boolean }) {
  const { academia } = useAcademiaAtual();
  const fluxo = useFluxoDoCadastro();
  const { mostrar } = useToast();
  const arquivo = useRef<HTMLInputElement>(null);
  const salvo = fluxo.rascunho.saude;
  const [respostas, setRespostas] = useState<(boolean | null)[]>(
    salvo?.respostas ?? PERGUNTAS_DE_SAUDE.map(() => null),
  );
  const [aceitou, setAceitou] = useState(salvo?.aceitouTermos ?? false);
  const [atestado, setAtestado] = useState<string | null>(null);
  const [erro, setErro] = useState<string>();
  const algumSim = respostas.some((r) => r === true);

  async function continuar() {
    if (pedirSaude && respostas.some((r) => r === null)) {
      setErro('Responda as quatro perguntas para seguir.');
      return;
    }
    setErro(undefined);
    await fluxo.seguir(
      { saude: { respostas: respostas.map(Boolean), aceitouTermos: true } },
      'plano',
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3.5">
      <TituloDoPasso linhas={['Antes do', 'primeiro treino']} />
      <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
        {pedirSaude ? 'Quatro perguntas rápidas. Só a equipe vê.' : 'Leia e aceite para seguir.'}
      </p>
      {pedirSaude
        ? PERGUNTAS_DE_SAUDE.map((p, i) => (
            <OptionPills
              key={p}
              rotulo={p}
              layout="faixa"
              className="border-0 border-t border-solid border-border pt-3"
              valor={respostas[i] === null ? null : respostas[i] ? 'sim' : 'nao'}
              aoMudar={(v) => setRespostas((r) => r.map((x, j) => (j === i ? v === 'sim' : x)))}
              opcoes={[
                { valor: 'nao', rotulo: 'Não' },
                { valor: 'sim', rotulo: 'Sim', tom: 'atencao' },
              ]}
            />
          ))
        : null}
      {algumSim ? (
        <Banner
          tom="atencao"
          icone={Alerta}
          titulo="Vamos pedir um atestado médico."
          acao={
            <>
              <input
                ref={arquivo}
                type="file"
                accept="image/*,application/pdf"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  const nome = e.target.files?.[0]?.name;
                  if (!nome) return;
                  setAtestado(nome);
                  mostrar({ texto: 'Atestado enviado para a equipe.', tom: 'sucesso' });
                }}
              />
              <Button variante="secundario" bloco onClick={() => arquivo.current?.click()}>
                {atestado ? `Trocar atestado (${atestado})` : 'Enviar atestado (foto ou PDF)'}
              </Button>
            </>
          }
        >
          Você pode enviar depois.
        </Banner>
      ) : null}
      <Checkbox
        checked={aceitou}
        aoMudar={setAceitou}
        className="border-0 border-t border-solid border-border pt-3"
      >
        <span className="text-text">
          Li e aceito os <strong className="font-semibold">termos de uso</strong>, a{' '}
          <strong className="font-semibold">política de privacidade</strong> e as{' '}
          <strong className="font-semibold">regras da {academia.marca.nome}</strong>, e declaro que
          as respostas são verdadeiras.
        </span>
      </Checkbox>
      {erro ? (
        <p role="alert" className="m-0 text-caption font-semibold text-danger">
          {erro}
        </p>
      ) : null}
      <Button
        bloco
        className="mt-auto"
        disabled={!aceitou}
        carregando={fluxo.salvando}
        onClick={() => void continuar()}
      >
        {aceitou ? 'CONTINUAR' : 'ACEITE OS TERMOS PARA SEGUIR'}
      </Button>
    </div>
  );
}
