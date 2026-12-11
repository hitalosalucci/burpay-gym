'use client';

import { useState } from 'react';
import type { CampoExtra, FormularioCadastro, TipoCampoExtra } from '@burpay/contracts';
import {
  Banner,
  Button,
  Carregando,
  Field,
  IconButton,
  Skeleton,
  Stepper,
  Toggle,
  useToast,
} from '@burpay/ui';
import { Fechar, Lapis, Mais } from '@burpay/ui/icones';
import { useFormularioDaGestao, useSalvarFormulario } from '@/data/gestao/gestao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const ROTULO_DO_TIPO: Record<TipoCampoExtra, string> = {
  texto: 'Texto curto',
  texto_longo: 'Texto longo',
  numero: 'Número',
  escolha: 'Escolha única',
  multipla: 'Várias escolhas',
  sim_nao: 'Sim ou não',
};
const comOpcoes = (t: TipoCampoExtra) => t === 'escolha' || t === 'multipla';

/** /dashboard/sign-up-form: o que o aluno preenche ao entrar, com perguntas da academia e prévia. */
export function FormularioDaGestaoTela() {
  const form = useFormularioDaGestao();
  return (
    <CascaDaGestao secao="formulario">
      {form.isPending ? (
        <Carregando rotulo="Carregando o formulário" className="gap-3">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-96" />
        </Carregando>
      ) : form.isError ? (
        <>
          <CabecalhoDaGestao titulo="Cadastro do aluno" />
          <ErroDaTela
            titulo="Não deu para abrir o formulário"
            erro={form.error}
            refazer={() => void form.refetch()}
          />
        </>
      ) : form.data ? (
        <Editor inicial={form.data} />
      ) : null}
    </CascaDaGestao>
  );
}

function Editor({ inicial }: { inicial: FormularioCadastro }) {
  const { academia } = useAcademiaAtual();
  const [f, setF] = useState(inicial);
  const salvar = useSalvarFormulario();
  const { mostrar } = useToast();
  const mudou = JSON.stringify(f) !== JSON.stringify(inicial);
  const invalida = f.campos.find(
    (c) => !c.rotulo.trim() || (comOpcoes(c.tipo) && c.opcoes.length < 2),
  );
  const mudarCampo = (id: string, parcial: Partial<CampoExtra>) =>
    setF((a) => ({ ...a, campos: a.campos.map((c) => (c.id === id ? { ...c, ...parcial } : c)) }));
  const mover = (i: number, d: -1 | 1) =>
    setF((a) => {
      const campos = [...a.campos];
      const [c] = campos.splice(i, 1);
      campos.splice(i + d, 0, c!);
      return { ...a, campos };
    });

  return (
    <>
      <CabecalhoDaGestao
        sobre="O que o aluno preenche ao entrar"
        titulo="Cadastro do aluno"
        acoes={
          <Button
            tamanho="pequeno"
            disabled={!mudou || !!invalida}
            carregando={salvar.isPending}
            onClick={() =>
              salvar.mutate(
                { ...f, campos: f.campos.map((c) => ({ ...c, rotulo: c.rotulo.trim() })) },
                {
                  onSuccess: () =>
                    mostrar({
                      texto: 'Formulário publicado. Vale para os próximos cadastros.',
                      tom: 'sucesso',
                    }),
                  onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                },
              )
            }
          >
            PUBLICAR FORMULÁRIO
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)] lg:items-start">
        <div className="flex flex-col gap-4">
          <Bloco rotulo="Campos padrão">
            <TituloDeSecao>Campos padrão · funcionam sem configurar</TituloDeSecao>
            {['Nome e sobrenome', 'Celular', 'E-mail'].map((c) => (
              <div
                key={c}
                className="flex items-center justify-between border-b border-solid border-border pb-2.5 text-[15px]"
              >
                <span className="font-semibold">{c}</span>
                <span className="text-[13px] text-text-muted">Sempre pedido</span>
              </div>
            ))}
            <Toggle
              rotulo="Data de nascimento"
              descricao="Para o parabéns no app e a idade no ranking"
              checked={f.pedirNascimento}
              aoMudar={(pedirNascimento) => setF((a) => ({ ...a, pedirNascimento }))}
            />
            <Toggle
              rotulo="Contato de emergência"
              descricao="Nome e telefone de alguém próximo"
              checked={f.pedirContatoEmergencia}
              aoMudar={(pedirContatoEmergencia) => setF((a) => ({ ...a, pedirContatoEmergencia }))}
            />
            <Toggle
              rotulo="Questionário de saúde"
              descricao="Lesões, cirurgias e restrições; a equipe vê antes da aula"
              checked={f.pedirSaude}
              aoMudar={(pedirSaude) => setF((a) => ({ ...a, pedirSaude }))}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="flex flex-col">
                <span className="text-[15px] font-semibold">Meta sugerida</span>
                <span className="text-[13px] text-text-muted">Já vem marcada no passo da meta</span>
              </span>
              <Stepper
                compacto
                valor={f.metaSugerida}
                min={Math.max(1, academia.regras.metaMinimaSemanal)}
                max={6}
                unidade="x"
                rotuloMenos="Diminuir meta sugerida"
                rotuloMais="Aumentar meta sugerida"
                aoMudar={(metaSugerida) => setF((a) => ({ ...a, metaSugerida }))}
              />
            </div>
          </Bloco>

          <Bloco rotulo="Perguntas da academia">
            <TituloDeSecao>
              Perguntas da {academia.marca.nomeCurto} · aparecem no passo 3
            </TituloDeSecao>
            {f.campos.length ? (
              <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {f.campos.map((c, i) => (
                  <li
                    key={c.id}
                    className="flex flex-col gap-2.5 rounded-card border border-solid border-border p-3"
                  >
                    <div className="flex items-start gap-2">
                      <Field
                        rotulo={`Pergunta ${i + 1} · ${ROTULO_DO_TIPO[c.tipo]}`}
                        className="flex-1"
                        value={c.rotulo}
                        maxLength={60}
                        onChange={(e) => mudarCampo(c.id, { rotulo: e.target.value })}
                        erro={c.rotulo.trim() ? undefined : 'Escreva a pergunta.'}
                      />
                      <div className="mt-6 flex gap-1">
                        <IconButton
                          rotulo={`Subir ${c.rotulo || 'pergunta'}`}
                          disabled={i === 0}
                          onClick={() => mover(i, -1)}
                        >
                          <span aria-hidden className="text-[18px] leading-none">
                            ↑
                          </span>
                        </IconButton>
                        <IconButton
                          rotulo={`Descer ${c.rotulo || 'pergunta'}`}
                          disabled={i === f.campos.length - 1}
                          onClick={() => mover(i, 1)}
                        >
                          <span aria-hidden className="text-[18px] leading-none">
                            ↓
                          </span>
                        </IconButton>
                        <IconButton
                          rotulo={`Remover ${c.rotulo || 'pergunta'}`}
                          onClick={() =>
                            setF((a) => ({ ...a, campos: a.campos.filter((x) => x.id !== c.id) }))
                          }
                        >
                          <Fechar tamanho={18} />
                        </IconButton>
                      </div>
                    </div>
                    {comOpcoes(c.tipo) ? (
                      <Field
                        rotulo="Opções"
                        ajuda="Separe por vírgula."
                        defaultValue={c.opcoes.join(', ')}
                        onChange={(e) =>
                          mudarCampo(c.id, {
                            opcoes: e.target.value
                              .split(',')
                              .map((o) => o.trim())
                              .filter(Boolean),
                          })
                        }
                        erro={c.opcoes.length < 2 ? 'Dê pelo menos duas opções.' : undefined}
                      />
                    ) : null}
                    <Toggle
                      rotulo="Obrigatória"
                      checked={c.obrigatorio}
                      aoMudar={(obrigatorio) => mudarCampo(c.id, { obrigatorio })}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="m-0 text-[14px] text-text-muted">
                Nenhuma pergunta extra. O cadastro fica mais curto.
              </p>
            )}
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold text-text-muted">Nova pergunta:</span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ROTULO_DO_TIPO) as TipoCampoExtra[]).map((tipo) => (
                  <Button
                    key={tipo}
                    variante="secundario"
                    tamanho="pequeno"
                    icone={<Mais tamanho={16} />}
                    disabled={f.campos.length >= 8}
                    onClick={() =>
                      setF((a) => ({
                        ...a,
                        campos: [
                          ...a.campos,
                          {
                            id: `campo-${a.campos.length + 1}-${tipo}`,
                            rotulo: '',
                            tipo,
                            obrigatorio: false,
                            opcoes: comOpcoes(tipo) ? ['Opção 1', 'Opção 2'] : [],
                          },
                        ],
                      }))
                    }
                  >
                    {ROTULO_DO_TIPO[tipo]}
                  </Button>
                ))}
              </div>
            </div>
          </Bloco>
          {invalida ? (
            <Banner tom="atencao">Complete as perguntas marcadas para publicar.</Banner>
          ) : null}
        </div>
        <Previa f={f} />
      </div>
    </>
  );
}

function Previa({ f }: { f: FormularioCadastro }) {
  return (
    <section aria-label="Prévia no celular" className="flex flex-col gap-2 lg:sticky lg:top-6">
      <TituloDeSecao>Prévia · passo 3 do cadastro</TituloDeSecao>
      <div className="mx-auto flex w-full max-w-[320px] flex-col gap-3 rounded-[28px] border-[6px] border-solid border-border-strong bg-bg p-4">
        <span className="text-[11px] font-semibold tracking-[1px] text-accent-ink">
          PASSO 3 · SEUS DADOS
        </span>
        {f.pedirNascimento ? <CampoFalso rotulo="Data de nascimento" exemplo="dd/mm/aaaa" /> : null}
        {f.pedirContatoEmergencia ? (
          <CampoFalso rotulo="Contato de emergência" exemplo="Nome e telefone" />
        ) : null}
        {f.campos.map((c) =>
          comOpcoes(c.tipo) || c.tipo === 'sim_nao' ? (
            <div key={c.id} className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold">
                {c.rotulo || 'Sua pergunta'}
                {c.obrigatorio ? '' : ' (opcional)'}
              </span>
              <span className="flex flex-wrap gap-1.5">
                {(c.tipo === 'sim_nao' ? ['Sim', 'Não'] : c.opcoes).map((o) => (
                  <span
                    key={o}
                    className="rounded-full border border-solid border-border-strong px-2.5 py-1 text-[12px]"
                  >
                    {o}
                  </span>
                ))}
              </span>
            </div>
          ) : (
            <CampoFalso
              key={c.id}
              rotulo={`${c.rotulo || 'Sua pergunta'}${c.obrigatorio ? '' : ' (opcional)'}`}
              exemplo={ROTULO_DO_TIPO[c.tipo]}
            />
          ),
        )}
        {!f.pedirNascimento && !f.pedirContatoEmergencia && !f.campos.length ? (
          <span className="text-[13px] text-text-muted">Este passo é pulado.</span>
        ) : null}
        <span className="mt-1 flex h-11 items-center justify-center rounded-ctl bg-accent font-display text-[17px] font-bold text-on-accent">
          CONTINUAR
        </span>
      </div>
      <span className="flex items-center justify-center gap-1.5 text-[13px] text-text-muted">
        <Lapis tamanho={14} />
        As mudanças valem para quem se cadastrar depois de publicar.
      </span>
    </section>
  );
}

function CampoFalso({ rotulo, exemplo }: { rotulo: string; exemplo: string }) {
  return (
    <span className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold">{rotulo}</span>
      <span className="flex h-10 items-center rounded-ctl border border-solid border-border-strong px-3 text-[13px] text-text-disabled">
        {exemplo}
      </span>
    </span>
  );
}
