'use client';

import { useState, type FormEvent } from 'react';
import { Apelido, type Sessao, type Tema } from '@burpay/contracts';
import { sugestoesDeApelido } from '@burpay/contracts/regras';
import { Banner, Button, Field, OptionPills, Segmented } from '@burpay/ui';
import { SemSinal } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { useConcluirBoasVindas } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { aplicarTema, gravarTemaEscolhido } from '@/lib/academia/tema';
import { textoDoErro } from '@/lib/erros';
import { useDoNavegador } from '@/lib/movimento';

const OUTRO = '__outro';
const NOME_DO_TEMA: Record<Tema, string> = { escuro: 'escuro', claro: 'claro' };

/**
 * Primeira tela do onboarding, dentro da abertura: como o aluno quer ser chamado e o tema
 * do app. O tema começa no da academia; a escolha vale só para este aparelho.
 */
export function BoasVindas({ sessao, aoConcluir }: { sessao: Sessao; aoConcluir: () => void }) {
  const { academia } = useAcademiaAtual();
  const sugestoes = sugestoesDeApelido(sessao.nome, sessao.apelido);
  const [escolha, setEscolha] = useState<string>(sugestoes[0] ?? OUTRO);
  const [outro, setOutro] = useState('');
  const [erro, setErro] = useState<string>();
  // O tema que já está na página (o aluno pode ter escolhido antes, em Conta).
  const naPagina = useDoNavegador<Tema>(
    () => (document.documentElement.dataset.theme === 'claro' ? 'claro' : 'escuro'),
    academia.marca.tema,
  );
  const [mudado, setTema] = useState<Tema | null>(null);
  const tema = mudado ?? naPagina;
  const concluir = useConcluirBoasVindas();
  const semInternet = useSemInternet();

  function mudarTema(novo: Tema) {
    setTema(novo);
    aplicarTema(academia.marca, novo);
    gravarTemaEscolhido(academia.endereco, novo === academia.marca.tema ? null : novo);
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    const r = Apelido.safeParse(escolha === OUTRO ? outro : escolha);
    if (!r.success) {
      setErro(r.error.issues[0]?.message ?? 'Escreva como quer ser chamado.');
      return;
    }
    setErro(undefined);
    try {
      await concluir.mutateAsync(r.data);
      aoConcluir();
    } catch {
      // O erro aparece no Banner abaixo.
    }
  }

  return (
    <form
      onSubmit={(e) => void entrar(e)}
      noValidate
      className="flex animate-boas-vindas-subir flex-col gap-5 rounded-t-[28px] bg-bg px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))] text-left text-text motion-reduce:animate-none"
    >
      <div className="flex flex-col gap-1.5">
        <h1
          id="titulo-boas-vindas"
          className="m-0 font-display text-[40px] leading-[.92] font-extrabold uppercase"
        >
          Como a gente te chama?
        </h1>
        <p className="m-0 text-[15px] text-text-muted">
          É assim que o app e a equipe vão falar com você.
        </p>
      </div>

      <OptionPills
        rotulo="Nome no app"
        valor={escolha}
        aoMudar={(v) => {
          setEscolha(v);
          setErro(undefined);
        }}
        opcoes={[
          ...sugestoes.map((s) => ({ valor: s, rotulo: s })),
          { valor: OUTRO, rotulo: 'Outro' },
        ]}
        erro={escolha === OUTRO ? undefined : erro}
      />
      {escolha === OUTRO ? (
        <Field
          rotulo="Como quer ser chamado"
          value={outro}
          maxLength={16}
          autoComplete="nickname"
          onChange={(e) => setOutro(e.target.value)}
          erro={erro}
        />
      ) : null}

      <div className="flex flex-col gap-2.5">
        <p aria-hidden className="m-0 text-[15px] leading-[1.35] font-semibold">
          Tema do app
        </p>
        <Segmented
          rotulo="Tema do app"
          valor={tema}
          aoMudar={mudarTema}
          opcoes={[
            { valor: 'escuro', rotulo: 'Escuro' },
            { valor: 'claro', rotulo: 'Claro' },
          ]}
        />
        <p className="m-0 text-[13px] text-text-muted">
          A {academia.marca.nomeCurto} usa o {NOME_DO_TEMA[academia.marca.tema]}. Você muda quando
          quiser em Conta.
        </p>
      </div>

      {semInternet ? (
        <Banner tom="atencao" icone={SemSinal} titulo="Sem internet." anunciar>
          Conecte o celular para entrar.
        </Banner>
      ) : concluir.isError ? (
        <Banner tom="perigo" titulo="Não deu para salvar." anunciar>
          {textoDoErro(concluir.error)} Tente de novo.
        </Banner>
      ) : null}

      <Button type="submit" bloco carregando={concluir.isPending} disabled={semInternet}>
        ENTRAR NO APP
      </Button>
    </form>
  );
}
