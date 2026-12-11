# Design: protótipo e Design System

Cópia dos artefatos de design feita em 10/12/2026, para o Claude Code ler sem internet. **Para o código, valem os ADRs** (`docs/adr`). Este material é referência de layout, estados e textos.

| Pasta | O que é | Original no Claude |
|---|---|---|
| `prototipo/` | Canvas "Burpay Gym — Fluxos e telas": 72 quadros em 17 páginas | https://claude.ai/artifact/9CKVBy4YgZdvSEzNoYAeY2 |
| `design-system/` | Design System Burpay Gym: tokens, guia e 23 componentes | https://claude.ai/artifact/SqkmHastpoMNWTLLyP2m4j |
| `box-prata/` | Telas de referência da Box Prata: abertura, entrada, transição, carregando e painel (ADR 0023) | pacote `implementacao-box-prata` |
| `../produto/PRD.md` | PRD exportado do Claude Docs | https://claude.ai/artifact/T3qmSK7gehT4mxF75cnKGN |

Para atualizar esta cópia a partir dos originais, use a skill `/sync-design`.

## Como ler um arquivo `.dc.html`

Cada quadro do canvas é um arquivo `.dc.html`:

- **Marcação dentro de `<x-dc>`**: HTML com estilos inline. Mostra exatamente a estrutura, os espaçamentos, os tamanhos de fonte e os textos da tela.
- **`{{nome}}`**: valor que vem da lógica da tela. `{{brand.*}}` é a marca da academia (nome, cores, cantos), que no código vem de `calcularMarca` (ADR 0006).
- **`<sc-for list="{{x}}" as="i">`**: repetição. **`<sc-if value="{{x}}">`**: mostra só quando `x` é verdadeiro.
- **`<script type="text/x-dc">`**: a lógica da tela. `renderVals()` / `_vals()` montam os dados e os estados; os métodos com `setState` são as interações. Aqui estão as regras que a tela simula (abertura do check-in, fila, limite do plano) e os textos de cada estado.
- **`data-props`** no script: ajustes de quadro (ex.: `estado` da Fila). Cada opção é um estado que o componente real precisa ter.
- `var(--accent)`, `var(--r-card)` etc. são os tokens de `design-system/tokens.json`. Cor em hex solta no protótipo é exceção a corrigir, não regra.
- `burpayBrand()`, `localStorage 'burpay:marca'` e `'burpay:regras'` são mecanismos do protótipo, não do produto. No código, marca e regras vêm dos serviços (ADR 0011).

Telas que **não** são produto: `Prototipo.dc.html` (hub de navegação), `Main.dc.html` (sistema visual), `componentes/Biblioteca.dc.html` (vitrine de componentes) e `mapa/Fluxos.dc.html` (mapa).

## Índice de quadros


### Comece aqui · Protótipo

> Comece por aqui. Os botões trocam o perfil (aluno, professor, recepção, dono no celular, dono no desktop, super-admin) e mostram os fluxos dele em ordem. Toque numa tela para abrir no Play. No painel MARCA NO PROTÓTIPO você troca nome, sigla, unidade, cidade, frase, cores, tema e cantos; ao aplicar, as 61 telas de aluno, professor, recepção e dono mudam juntas.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| Central do protótipo: perfis, fluxos e marca | `prototipo/Prototipo.dc.html` | não é tela do produto (hub) |

### Sistema visual


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| Sistema visual e tokens | `prototipo/Main.dc.html` | não é tela do produto (sistema visual) |

### Componentes

> As telas do protótipo leem a marca escolhida na Central do protótipo (primeira página). Esta biblioteca mostra lado a lado as duas academias de exemplo e não muda com a marca.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| Biblioteca de componentes · escuro e claro | `prototipo/componentes/Biblioteca.dc.html` | não é tela do produto (vitrine; ver Storybook) |

### Mapa de fluxos

> As 66 telas estão prontas. Toque numa tela para abrir o fluxo dela no Play; as setas mostram a ordem.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| Mapa de fluxos por perfil | `prototipo/mapa/Fluxos.dc.html` | não é tela do produto (mapa) |

### App do aluno

> Mesma tela, outra academia. Só os tokens mudam: primária laranja, tema claro e cantos arredondados. Como a Maré é academia (não box), a home mostra a ficha do aluno no lugar do WOD, e o plano 3x por semana aparece como aulas restantes.

> Fluxo clicável (Play): código do box, abertura, cadastro, início, agenda, check-in, treino, evolução e plano. Na agenda, o aluno escolhe o dia na faixa de cima (chama = treinou, check = check-in feito, halter = tem aula), toca no card e confirma na folha. Quem vai na aula e quando o check-in abre seguem as regras da academia, editáveis no painel Regras do protótipo.

> Aluno · do código do box ao check-in e ao pagamento


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Encontre seu box (só no domínio principal) | `prototipo/aluno/Encontre.dc.html` | `burpay.app/` (plataforma) |
| 2 · Cadastro: meta semanal | `prototipo/aluno/Meta.dc.html` | `/sign-up/goal` |
| 3 · Início (Usina Box, escuro) | `prototipo/aluno/Home.dc.html` | `/` |
| 4 · Agenda da semana | `prototipo/aluno/Agenda.dc.html` | `/schedule?dia&modalidade&aula&folha` |
| 5 · Check-in feito | `prototipo/aluno/Checkin.dc.html` | estado de sucesso da folha da aula em `/schedule` |
| 6 · Treino do dia (WOD) | `prototipo/aluno/Treino.dc.html` | `/workout` |
| 7 · Evolução e gamificação | `prototipo/aluno/Evolucao.dc.html` | `/progress` |
| 8 · Meu plano: atraso e Pix | `prototipo/aluno/Plano.dc.html` | `/plan` |
| 3b · Início (Academia Maré, claro) | `prototipo/aluno/HomeMare.dc.html` | `/` |

### Aluno · acesso e cadastro

> Aluno · do convite ou do código do box até o primeiro check-in

> Dois caminhos: pelo link que o box manda (abre direto na Abertura, no subdomínio ou no caminho do box) ou pelo convite da recepção, que já traz nome, plano e primeira aula. A conta é da academia: o mesmo e-mail pode ter outra conta em outro box. Encontre seu box só aparece para quem abre o domínio principal sem o link. O passo 4, meta semanal, fica na página App do aluno. Os campos da caixa PERGUNTAS DA USINA vêm do formulário que o dono monta.

> Plano mensal: cartão recorrente ou Pix a cada mês. Trimestral, semestral e anual: à vista ou parcelado no cartão, ou Pix à vista. Sem boleto. O dinheiro cai direto na conta Mercado Pago da academia.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| A · Convite do box (dados prontos) | `prototipo/aluno/acesso/Convite.dc.html` | `/invite/[code]` |
| B · Abertura com a marca da academia | `prototipo/aluno/acesso/Abertura.dc.html` | `/welcome` |
| B2 · Abertura configurável pelo box | `prototipo/aluno/acesso/AberturaConfiguravel.dc.html` | `/welcome` e ao abrir o app (ADR 0022) |
| C · Entrar com código | `prototipo/aluno/acesso/Entrar.dc.html` | `/sign-in` |
| 1–2 · Criar conta e confirmar celular | `prototipo/aluno/acesso/Conta.dc.html` | `/sign-up/account` |
| 3 · Dados e perguntas da academia | `prototipo/aluno/acesso/Dados.dc.html` | `/sign-up/details` |
| 5 · Saúde e termos | `prototipo/aluno/acesso/Saude.dc.html` | `/sign-up/health` |
| 6 · Escolher plano e período | `prototipo/aluno/acesso/Planos.dc.html` | `/sign-up/plan` |
| 7 · Pagamento (cartão ou Pix) | `prototipo/aluno/acesso/Pagamento.dc.html` | `/sign-up/payment` |
| Depois · Ativar avisos | `prototipo/aluno/acesso/Notificacoes.dc.html` | `/sign-up/notifications` |
| Depois · Instalar na tela de início | `prototipo/aluno/acesso/Instalar.dc.html` | `/install` |
| D · Primeira entrada: apelido e tema | `prototipo/aluno/acesso/BoasVindas.dc.html` | sobre qualquer tela do aluno, na primeira entrada (ADR 0022) |

### Aluno · exceções de aula

> Aluno · quando a aula não é só tocar em check-in

> Fila: quem entra pela fila já fica com check-in feito e recebe aviso. A promoção para 10 min antes da aula. Limite do plano: a semana reabre na segunda; aula avulsa não conta no limite. Confirmação obrigatória: só nos horários que o dono marcar, com prazo configurável.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Detalhe da aula | `prototipo/aluno/aula/Aula.dc.html` | `/classes/[id]` |
| 2 · Lotada: fila e promoção automática | `prototipo/aluno/aula/Fila.dc.html` | estado "lotada / na fila" da folha em `/schedule` |
| 3 · Limite do plano: avulsa ou upgrade | `prototipo/aluno/aula/Limite.dc.html` | `/classes/[id]/limit` |
| 4 · Confirmação obrigatória na véspera | `prototipo/aluno/aula/Lembrete.dc.html` | `/classes/[id]/confirm` |

### Aluno · treino e evolução

> Aluno · resultado, recordes, ficha e conquistas

> Box registra o WOD e compara com a turma do mesmo horário. Academia usa a ficha (exemplo da Maré, tema claro e cantos arredondados). Conquistas têm quatro níveis nas cores das anilhas: verde, amarela, azul e vermelha. Aulas: 10, 50, 100, 250. Semanas seguidas na meta: 4, 8, 12, 26. Troque o nível da conquista em Tweaks.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Registrar resultado do WOD | `prototipo/aluno/treino/Resultado.dc.html` | `/workout/result/[classId]` |
| 2 · Recordes pessoais | `prototipo/aluno/treino/Recordes.dc.html` | `/progress/records` |
| 3 · Ficha em execução (Maré, claro) | `prototipo/aluno/treino/Ficha.dc.html` | `/workout/program` |
| 4 · Conquista desbloqueada | `prototipo/aluno/treino/Conquista.dc.html` | `/progress/achievements/[id]` |

### Aluno · avisos e eventos

> Aluno · avisos, confirmação de leitura e eventos pagos

> Um aviso pode sair em vários formatos ao mesmo tempo: push, banner na home, card no feed e modal. Todo aviso fica na central, com a cor da categoria. Só o modal pode pedir confirmação de leitura; o dono vê quem já confirmou nas métricas do aviso.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Central de avisos | `prototipo/aluno/avisos/Central.dc.html` | `/notices` |
| 2 · Aviso em modal: li e entendi | `prototipo/aluno/avisos/Modal.dc.html` | `/notices/[id]` |
| 3 · Eventos | `prototipo/aluno/avisos/Eventos.dc.html` | `/events` |
| 4 · Inscrição paga em evento | `prototipo/aluno/avisos/Evento.dc.html` | `/events` |

### Aluno · conta e plano

> Aluno · conta, troca de plano, cancelamento e estados

> Subir de plano: vale na hora e cobra só a diferença dos dias que faltam no ciclo (R$ 40 × 27/31 = R$ 34,84). Descer: só na renovação. Cancelar: para a recorrência, sem reembolso, e o aluno treina até o fim do período pago. Os mesmos valores aparecem na tela de limite do plano.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Conta | `prototipo/aluno/conta/Conta.dc.html` | `/account` |
| 2 · Subir de plano (proporcional) | `prototipo/aluno/conta/Upgrade.dc.html` | `/plan/change` |
| 3 · Cancelar recorrência | `prototipo/aluno/conta/Cancelar.dc.html` | `/plan/cancel` |
| 4 · Notificações | `prototipo/aluno/conta/Preferencias.dc.html` | `/account/preferences` |
| 5 · Trocar de perfil | `prototipo/aluno/conta/Trocar.dc.html` | `/account/profile` |
| 6 · Sem internet, dia vazio, sem permissão | `prototipo/aluno/conta/Estados.dc.html` | componentes de estado (sem internet, dia vazio, sem acesso) |

### App do professor

> A chamada só aparece quando o dono escolhe o modo de presença com confirmação do professor. No modo padrão, o check-in do aluno já conta como presença e esta tela vira só a lista da aula, com encaixe.

> Professor · aulas do dia, chamada e treino

> O que o professor vê depende das permissões que o dono der ao perfil Professor ou à pessoa. Aqui o financeiro está fechado: a lista de alunos mostra só a situação (em dia, em atraso), sem valores. Saúde e notas da equipe aparecem só para equipe.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Hoje do professor | `prototipo/professor/Hoje.dc.html` | `/coach` |
| 2 · Chamada (modo confirmação) | `prototipo/professor/Chamada.dc.html` | `/coach/classes/[id]/attendance` |
| 3 · Montar e agendar WOD | `prototipo/professor/Wod.dc.html` | `/coach/wod` |
| 4 · Lista da aula e encaixe (modo padrão) | `prototipo/professor/Lista.dc.html` | `/coach/classes/[id]` |
| 5 · Alunos | `prototipo/professor/Alunos.dc.html` | `/coach/students` |
| 6 · Perfil do aluno | `prototipo/professor/Aluno.dc.html` | `/coach/students` |
| 7 · Editor de ficha (Maré, claro) | `prototipo/professor/Ficha.dc.html` | `/coach/students/[id]/program` |
| 8 · Agenda e aula extra | `prototipo/professor/Extra.dc.html` | `/coach/schedule` |

### App da recepção

> Recepção · balcão, convite e baixa manual

> Cadastro no balcão vira convite: o aluno recebe o link e termina pelo celular (é o caminho A da página de acesso). Baixa manual libera o check-in na hora e fica no histórico com o nome de quem registrou.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Hoje no balcão | `prototipo/recepcao/Hoje.dc.html` | `/front-desk` |
| 2 · Cadastro rápido e convite | `prototipo/recepcao/Cadastro.dc.html` | `/front-desk/sign-up` |
| 3 · Baixa manual de pagamento | `prototipo/recepcao/Baixa.dc.html` | `/front-desk/payment` |

### App do dono


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Painel no celular | `prototipo/dono/Painel.dc.html` | `/dashboard` |
| 2 · Novo aviso com formatos combinados | `prototipo/dono/Aviso.dc.html` | `/dashboard/notices` |

### Desktop do dono

> Dono no desktop · painel gerencial e editor de marca


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Painel gerencial | `prototipo/desktop/Painel.dc.html` | `/dashboard` |
| 2 · Editor de marca com pré-visualização | `prototipo/desktop/Marca.dc.html` | `/dashboard/brand` |

### Dono no desktop · gestão

> Dono no desktop · alunos, dinheiro, planos, agenda e eventos


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Alunos | `prototipo/desktop/Alunos.dc.html` | `/dashboard/students` |
| 2 · Financeiro e Mercado Pago | `prototipo/desktop/Financeiro.dc.html` | `/dashboard/finance` |
| 3 · Planos e períodos | `prototipo/desktop/Planos.dc.html` | `/dashboard/plans` |
| 4 · Grade semanal e exceções | `prototipo/desktop/Agenda.dc.html` | `/dashboard/schedule` |
| 5 · Eventos e inscrições | `prototipo/desktop/Eventos.dc.html` | `/dashboard/events` |

### Dono no desktop · configuração

> Dono no desktop · avisos, equipe, regras, cadastro e unidades

> Tudo aqui vale na hora, sem aprovação. O dono libera permissões por perfil (Professor, Recepção, Gerente) e abre exceções por pessoa. As regras alimentam as telas do aluno: prazos de check-in, bloqueio por atraso, fila, confirmação na véspera e meta mínima.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Avisos e métricas de leitura | `prototipo/desktop/Avisos.dc.html` | `/dashboard/notices` |
| 2 · Equipe e permissões | `prototipo/desktop/Equipe.dc.html` | `/dashboard/team` |
| 3 · Regras da academia | `prototipo/desktop/Regras.dc.html` | `/dashboard/rules` |
| 4 · Formulário de cadastro | `prototipo/desktop/Formulario.dc.html` | `/dashboard/sign-up-form` |
| 5 · Unidades da rede | `prototipo/desktop/Unidades.dc.html` | `/dashboard/locations` |

### Super-admin

> Só com a marca da plataforma (grafite, giz e cobalto). Preços das faixas e meio de cobrança das academias seguem em aberto no PRD: por isso os valores aparecem entre colchetes.


| Quadro | Arquivo | Rota no app (ARQUITETURA §6) |
|---|---|---|
| 1 · Academias da plataforma | `prototipo/admin/Academias.dc.html` | `/admin` |
| 2 · Nova academia | `prototipo/admin/Nova.dc.html` | `/admin/gyms/new` |
| 3 · Cobrança SaaS | `prototipo/admin/Cobranca.dc.html` | `/admin/billing` |
| 4 · Suporte e saúde | `prototipo/admin/Saude.dc.html` | `/admin/health` |
