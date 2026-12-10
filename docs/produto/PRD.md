# PRD — Plataforma para Academias e Boxes

> **Cópia exportada do Claude Docs em 10/12/2026** (original: https://claude.ai/artifact/T3qmSK7gehT4mxF75cnKGN).
> Quando o PRD e um ADR aceito divergirem, **vale o ADR**. Divergências conhecidas:
> - **Conta e vínculos / Distribuição** (seção "Arquitetura de produto"): a conta é **da academia**, sem troca de box dentro do app e sem QR code na busca do box, que só aparece no domínio principal ([ADR 0004](../adr/0004-endereco-e-conta-por-academia.md)).
> - **Endereço da academia:** subdomínio ou caminho, escolhido no super-admin ([ADR 0004](../adr/0004-endereco-e-conta-por-academia.md)).


Versão 0.1 · Dec 9, 2026 · @Hitalo Salucci Carvalho

## Visão geral

O Burpay Gym dá a academias e boxes de CrossFit um app com a marca de cada um, centrado em check-in nas aulas, frequência semanal do aluno e controle das mensalidades. O mesmo produto atende Aluno, Professor, Recepção e Dono, no celular, no PWA e no desktop, e tem um painel próprio para a plataforma gerir as academias clientes.

**Problema.** O box pequeno controla presença em grupo de WhatsApp, cobrança em planilha e avisos em mensagens soltas. O dono só percebe que um aluno está sumindo quando ele cancela, e cada cobrança depende de alguém lembrar o aluno à mão.

**Proposta.**

- **Aluno:** reserva a aula em dois toques, vê a semana de treino e paga a mensalidade no app.
- **Professor:** vê quem vem para a turma, publica o treino e manda avisos.
- **Recepção:** cadastra aluno no balcão, dá baixa em pagamento e encaixa aluno na aula.
- **Dono:** enxerga receita, inadimplência, ocupação e alunos em risco num painel e configura todas as regras sem depender de suporte.

**Objetivos do MVP** (metas iniciais a validar com as primeiras academias):

| Objetivo | Métrica | Meta inicial |
| --- | --- | --- |
| Check-in vira hábito | % das presenças registradas pelo app | ≥ 80% em 60 dias de uso |
| Cadastro sem fricção | Tempo do link de convite até a conta ativa | mediana < 3 min |
| Cobrança previsível | % das mensalidades pagas até o vencimento | +15 p.p. sobre a linha de base da academia |
| Retenção pela frequência | % dos alunos ativos batendo a meta semanal | ≥ 50% |
| Academia autônoma | Academias publicadas sem ajuda do suporte | ≥ 70% |

## Registro de decisões

Vinte e cinco decisões de escopo foram fechadas em 09/12/2026 e orientam todo o restante do documento.

| # | Tema | Decisão | O que muda no produto |
| --- | --- | --- | --- |
| 1 | Distribuição | App único nas lojas + PWA aberto por link do box | Tela "Encontre seu box" antes do login; a marca é aplicada ao identificar a academia e fica guardada para as próximas aberturas |
| 2 | Fluxo do dinheiro | Cada academia conecta a própria conta de gateway | Integração por autorização (OAuth); o dinheiro cai direto na conta da academia |
| 3 | Gateway no lançamento | Só Mercado Pago | Camada de pagamento abstrata para incluir outros gateways depois |
| 4 | Formas de pagamento | Cartão recorrente, cartão à vista ou parcelado, Pix avulso por cobrança e registro manual | Sem boleto; Pix gerado a cada ciclo |
| 5 | Validação de presença | O dono escolhe entre dois modos | Padrão: o check-in já conta como presença. Alternativa: o professor confirma na lista da aula |
| 6 | Perfis | Aluno, Professor, Recepção e Dono | Rede com várias unidades; aluno e professor podem ter vínculo com mais de um box |
| 7 | Treinos | WOD do dia e ficha individual | O formato padrão segue o tipo da academia (box ou academia) |
| 8 | Gamificação | Meta semanal, sequência de semanas, conquistas e ranking | Ranking pode ser desligado pela academia |
| 9 | Planos | Limite de aulas, períodos (mensal, trimestral, semestral, anual), aula avulsa e pacotes | Trancamento fica fora do MVP |
| 10 | Regras de aula | Vagas limitadas ou ilimitadas, lista de espera, prazos de check-in e cancelamento, bloqueio por inadimplência | Tudo configurável pelo dono; grade por dia da semana com exceções (feriados, fechamento). Penalidade por falta fica fora do MVP |
| 11 | Agregadores | Wellhub e TotalPass fora do MVP | Modelo de dados já aceita vínculo do tipo agregador |
| 12 | Painel da plataforma | Super-admin entra no MVP | Cadastro de academias, cobrança do SaaS, suporte e saúde da operação |
| 13 | Nome | Burpay Gym (burpee + pay) | Slogan: "Menos planilha, mais burpee." Busca no INPI e domínio pendentes |
| 14 | Lista de espera | Promoção automática | O primeiro da fila entra na aula e recebe push |
| 15 | Planos de período | À vista (Pix ou cartão) ou parcelado no cartão | Não existe mensalidade com fidelidade |
| 16 | Troca de plano | Durante a vigência, só sobe; a troca vale na hora, com cobrança proporcional | Descer de plano só na renovação |
| 17 | Cancelamento | Cancelar encerra a recorrência, sem reembolso | O aluno usa o plano até o fim do período já pago |
| 18 | Ranking | O aluno não pode se ocultar | A academia pode desligar o ranking para todos |
| 19 | Lembrete do check-in obrigatório | A academia escolhe o critério | Dias habituais do aluno ou horário fixo diário |
| 20 | Saúde no cadastro | PAR-Q e atestado no formulário padrão, desligados | A academia só precisa ligar |
| 21 | Permissões | O dono configura por perfil e por pessoa da equipe | Quem tem permissão age direto, sem fluxo de aprovação (inclui publicar avisos) |
| 22 | Cobrança do SaaS | Preço por faixa de alunos ativos | Meio de cobrança ainda em aberto |
| 23 | Tipografia | Barlow Condensed nos títulos e números, Barlow no texto | Fixa da plataforma no MVP |
| 24 | Stack técnica | Definida depois pelo time de engenharia | O design não depende dela |
| 25 | Protótipos | Duas marcas fictícias lado a lado | Box verde-limão no escuro e academia laranja no claro, para provar os tokens |

## Perfis e permissões

Cada pessoa tem uma única conta e um ou mais vínculos; cada vínculo é um papel numa academia ou unidade. Um professor do Box A pode ser aluno do Box B com o mesmo login.

- **Aluno:** treina, faz check-in, acompanha a própria frequência e paga o próprio plano.
- **Professor:** dá aulas, confirma presença, cria treinos e, se o dono permitir, cria aulas e avisos.
- **Recepção:** cadastra e convida alunos, encaixa aluno em aula e registra pagamentos. Não vê o painel financeiro completo.
- **Dono:** acesso total à academia. Pode ter alcance de rede (todas as unidades) ou de uma unidade só, o que cobre o papel de gerente de unidade.
- **Super-admin:** equipe da plataforma. Gere academias, cobrança do SaaS e suporte; não opera o dia a dia das academias.

| Capacidade | Aluno | Professor | Recepção | Dono | Super-admin |
| --- | --- | --- | --- | --- | --- |
| Fazer check-in e ver a própria frequência | Sim | Não | Não | Não | Não |
| Pagar e gerenciar o próprio plano | Sim | Não | Não | Não | Não |
| Ver a lista da aula e confirmar presença | Não | Sim | Sim | Sim | Não |
| Encaixar aluno na aula, mesmo lotada | Não | Configurável | Sim | Sim | Não |
| Cadastrar e convidar aluno | Não | Configurável | Sim | Sim | Não |
| Criar e editar treinos | Não | Sim | Não | Sim | Não |
| Criar aulas extras e eventos | Não | Configurável | Configurável | Sim | Não |
| Editar a grade semanal e as exceções | Não | Não | Configurável | Sim | Não |
| Publicar avisos | Não | Configurável (só as próprias turmas por padrão) | Configurável | Sim | Não |
| Registrar pagamento manual | Não | Não | Sim | Sim | Não |
| Ver painel gerencial e financeiro completo | Não | Não | Não | Sim | Não |
| Configurar marca, regras, planos e Mercado Pago | Não | Não | Não | Sim | Não |
| Gerir equipe e permissões | Não | Não | Não | Sim | Não |
| Gerir academias, cobrança do SaaS e suporte | Não | Não | Não | Não | Sim |

"Configurável" é uma permissão que o dono liga ou desliga por perfil e, se quiser, por pessoa da equipe, no menu Equipe. Quem tem a permissão age direto, sem fluxo de aprovação.

## Arquitetura de produto

A plataforma é multi-academia: cada academia é uma organização isolada, com unidades, marca e conta de pagamento próprias. A pessoa entra por um link do box, e o app já abre com a marca certa.

**Hierarquia**

1. **Plataforma:** catálogo global, modelos padrão e super-admin.
2. **Organização** (academia ou rede): marca, planos, conta Mercado Pago, equipe e regras gerais.
3. **Unidade:** endereço, fuso horário, grade de aulas, exceções e equipe local. Uma academia sem rede tem uma única unidade, invisível na interface.
4. **Aula ou evento:** ocorrência com data, horário, vagas e professor.
5. **Reserva:** o check-in de um aluno numa aula, com seu estado.

A marca, os planos e a conta de pagamento ficam na organização. Cada plano indica em quais unidades vale. Regras de check-in podem ser sobrescritas por unidade.

**Conta e vínculos**

- A pessoa é identificada por e-mail e celular verificado; o CPF evita contas duplicadas.
- Cada vínculo guarda organização, unidade, papel e situação (convidado, ativo, inativo).
- Aluno em dois boxes tem dois vínculos, dois planos e dois temas. A troca de box fica no avatar, sempre a um toque.
- Uma academia nunca vê os vínculos que a pessoa tem com outras.

**Distribuição: como o aluno chega**

1. **Pelo link do box** (ex.: `app.dominio.com/crossfit-exemplo` ou QR na recepção): abre o PWA ou o app instalado já com a marca da academia.
2. **Pelo app da loja, sem link:** tela neutra "Encontre seu box", com código de 6 caracteres, leitura de QR ou busca por nome e cidade.
3. **Depois da primeira vez:** tema, logo e tela de abertura ficam guardados no aparelho, e as próximas aberturas já mostram a academia.
4. **Pessoa com vários vínculos:** o app abre no último box e papel usados.

Antes de a academia ser identificada, as telas usam a marca neutra da plataforma. Por isso o link do box é o canal principal de convite.

**Agregadores (fase 2).** Um vínculo do tipo "agregador" (Wellhub, TotalPass) já existe no modelo, sem plano nem cobrança. A validação do check-in por API entra numa fase seguinte.

## Marca própria e tokens de tema

A academia informa até duas cores e o logo; a plataforma gera todos os tokens do tema claro e do escuro e mostra o resultado antes de publicar. Nenhuma troca de marca exige nova versão do app.

**O que a academia envia**

| Item | Obrigatório | Observação |
| --- | --- | --- |
| Cor primária | Sim | Cor de ação: check-in, botões principais, destaques |
| Cor secundária | Não | Apoio: gráficos, conquistas, etiquetas de tipo de aula |
| Logo horizontal | Sim | SVG ou PNG; versão para fundo claro e para fundo escuro (uma basta, a outra é derivada) |
| Símbolo | Sim | Ícone do PWA (512 px), avatar da academia, favicon |
| Tela de abertura | Não | Cor de fundo, imagem ou vídeo de até 5 s, frase curta |
| Capa do login | Não | Foto da própria academia |
| Tema padrão | Sim | Claro, escuro ou do sistema (padrão: do sistema) |
| Dados públicos | Sim | Nome, nome curto (até 12 caracteres, para o ícone instalado), endereço, WhatsApp, Instagram |

**Camadas de tokens**

1. **Primitivos:** escalas de 50 a 950 geradas em OKLCH a partir das cores da academia, mais os neutros da plataforma.
2. **Semânticos:** `bg`, `surface`, `surface-raised`, `text`, `text-muted`, `border`, `accent`, `on-accent`, `success`, `warning`, `danger`, `info`, `focus`. Cada um tem valor para claro e escuro.
3. **De componente:** `button.primary.bg`, `checkin.confirmed.bg`, `week.day.present`, `streak.flame` e similares, sempre apontando para os semânticos.

As telas só usam tokens semânticos ou de componente. Trocar a marca muda as variáveis CSS em tempo de execução; o tema fica em cache no aparelho.

**Regras automáticas de qualidade**

- Contraste mínimo AA: 4,5:1 para texto e 3:1 para componentes. Se a cor falhar num dos temas, a luminosidade é ajustada só naquele tema, e o editor mostra o ajuste.
- `on-accent` (texto sobre a cor primária) é escolhido entre preto e branco pelo maior contraste.
- Cores de status (sucesso, atenção, erro) são da plataforma e não são editáveis. Se a marca colidir com uma delas (ex.: marca vermelha), o status muda de tom e ganha ícone.
- Nenhum status depende só de cor: sempre há ícone, forma ou texto.

**Editor de marca com pré-visualização**

- Ao lado dos campos, quatro telas de celular em tempo real: abertura, login, home do aluno e check-in confirmado.
- Alternância claro/escuro lado a lado e visão desktop.
- Rascunho separado do publicado; o botão Publicar aplica para todos, e versões anteriores podem ser restauradas.
- A tipografia é fixa da plataforma no MVP, para garantir qualidade em qualquer marca.

## Onboarding e cadastro do aluno

Três portas de entrada levam ao mesmo cadastro, e uma academia que não configura nada já usa o formulário padrão. Os campos extras da academia entram como mais uma etapa, sem quebrar o fluxo.

**Portas de entrada**

1. **Auto-cadastro:** o aluno abre o link ou o QR do box e cria a conta. A academia pode exigir aprovação da equipe (desligado por padrão).
2. **Convite:** professor, recepção ou dono informa nome e celular ou e-mail, e opcionalmente o plano. O aluno recebe o link (compartilhado por WhatsApp, e-mail ou SMS) e o abre com os dados já preenchidos.
3. **Cadastro no balcão:** a recepção preenche tudo no desktop ou tablet; o aluno recebe o link só para criar a senha e aceitar os termos.

**Fluxo padrão do aluno**

1. Abertura com a marca do box: Criar conta ou Já tenho conta.
2. Conta: nome, e-mail, celular com código de verificação, senha ou entrar com Google/Apple.
3. Dados pessoais: CPF e data de nascimento.
4. Perfil de treino, uma pergunta por tela e com opção de pular: objetivo, experiência e meta de dias por semana (numeral grande, de 2 a 6).
5. Campos extras da academia, se houver.
6. Termos e regras do box (aceite obrigatório). Dados de saúde, quando pedidos, têm consentimento separado.
7. Plano: contratar e pagar no app, ou "Combinar na recepção". No convite, o plano já vem atribuído.
8. Permissão de notificações, explicada pelo benefício: lembrete de aula e de vencimento.
9. Primeira home: card "Sua próxima aula" com o botão de check-in.

O progresso aparece como "Passo X de N" no topo. Sair no meio salva o que foi preenchido, e o próximo acesso retoma do mesmo passo.

**Campos padrão**

| Campo | Ligado por padrão | Obrigatório por padrão | Academia pode desligar |
| --- | --- | --- | --- |
| Nome completo | Sim | Sim | Não |
| E-mail | Sim | Sim | Não |
| Celular verificado | Sim | Sim | Não |
| CPF | Sim | Sim | Só se pagamentos pelo app estiverem desligados |
| Data de nascimento | Sim | Sim | Sim |
| Foto | Sim | Não | Sim |
| Gênero | Não | Não | Sim |
| Contato de emergência | Não | Não | Sim |
| Objetivo, experiência e meta semanal | Sim | Não | Sim |
| Questionário de saúde (PAR-Q) e atestado médico | Não | Não | Sim |

**Campos extras configuráveis**

- Tipos: texto curto, texto longo, número, data, escolha única, múltipla escolha, sim/não, envio de arquivo (atestado, foto) e aceite de documento.
- Propriedades: rótulo, texto de ajuda, obrigatório ou não, ordem, etapa em que aparece e quem vê a resposta (só dono ou toda a equipe).
- Valem também no convite e no cadastro de balcão. Respostas aparecem no perfil do aluno e podem ser exportadas.
- Mudar o formulário não afeta quem já se cadastrou; a academia pode pedir que alunos atuais completem um campo novo.

## Agenda, aulas e eventos

A grade é um modelo semanal por unidade que gera as aulas reais; exceções, aulas extras e eventos entram por cima desse modelo. Toda aula ou evento pode ter vagas limitadas ou ilimitadas.

**Tipos de aula.** Cada unidade cadastra seus tipos (CrossFit, LPO, Mobilidade, Musculação livre etc.), com cor, duração padrão e quais planos dão acesso.

**Grade semanal**

- Cada horário tem: dia da semana, início, duração, tipo, professor, espaço e vagas (número ou ilimitada).
- Uma alteração na grade vale a partir de uma data escolhida e não mexe em reservas já feitas sem avisar.
- A academia define quantos dias à frente o aluno enxerga a agenda (padrão: 7 dias).

**Exceções**

- Feriado ou fechamento: dia inteiro ou só alguns horários, numa data ou num intervalo.
- Aula cancelada, horário trocado ou professor substituído, numa data específica.
- Ao cancelar uma aula com reservas, quem reservou recebe push e card na home na hora, e o crédito volta para quem usa pacote.
- Calendário de feriados nacionais sugerido automaticamente; a academia confirma quais vai seguir.

**Aula extra.** Aula avulsa numa data específica, com as mesmas regras de vagas e check-in da grade.

**Eventos**

- Exemplos: competição interna, workshop, aulão, confraternização.
- Campos: título, capa, descrição, data e hora, local, vagas (limitadas ou ilimitadas), período de inscrição, preço (grátis ou pago por Pix ou cartão avulso) e público (todos, planos específicos ou convidados).
- Inscrição é separada do check-in: o evento pode ter check-in no dia e lista de espera.

**Como o aluno vê a agenda**

- Faixa horizontal com os dias da semana no topo e as aulas do dia em lista.
- Cada aula mostra horário, tipo, professor, vagas restantes e o estado: disponível, reservada, lotada (com fila), encerrada ou cancelada.
- Filtros por tipo de aula e professor; atalho para "meus horários de sempre".

## Check-in e presença

O check-in é a reserva da vaga na aula; o dono escolhe se ele já vale como presença ou se o professor precisa confirmar. É a funcionalidade principal do produto e deve levar no máximo dois toques a partir da home.

**Modos de presença**

| Modo | Quando vira presença | Para quem serve |
| --- | --- | --- |
| A. Check-in é presença (padrão) | No momento do check-in | Box sem controle de entrada, alunos que cancelam quando não vão |
| B. Confirmação do professor | Quando o professor marca o aluno na lista, durante a aula ou até X minutos depois | Academia que quer frequência real e registro de faltas |

No modo B, quem reservou e não foi marcado vira falta quando a lista é fechada. Se o professor não fizer a chamada em até X horas, as reservas ficam "não confirmadas", não contam como falta e o dono recebe um alerta.

**Regras configuráveis**

| Regra | Padrão sugerido | Opções |
| --- | --- | --- |
| Abertura do check-in | Quando a aula entra na agenda visível | Ou X horas antes do início |
| Fechamento do check-in | 10 min antes do início | X min antes, no horário ou até X min depois |
| Prazo para cancelar | Até 60 min antes | X min antes; depois disso o botão some |
| Vagas | Definidas em cada aula | Número ou ilimitada |
| Lista de espera | Ligada, até 10 pessoas | Liga/desliga, tamanho da fila |
| Aulas por dia por aluno | 1 | Número ou sem limite |
| Limite do plano | Conforme o plano | Aulas por semana ou por mês, ou créditos do pacote |
| Bloqueio por inadimplência | Após 5 dias de atraso | Liga/desliga, número de dias |
| Check-in obrigatório para treinar | Desligado | Liga lembretes (dias habituais do aluno ou horário fixo, à escolha da academia) e destaque na home |
| Encaixe pela equipe | Permitido, mesmo com a aula lotada | Liga/desliga por papel |

**Lista de espera**

- Com a aula lotada, o botão vira "Entrar na fila" e mostra a posição.
- Quando uma vaga abre, o primeiro da fila entra na aula automaticamente e recebe push.
- A promoção para quando o check-in fecha; quem sobra na fila é avisado.

**Bloqueios e mensagens ao aluno**

- Limite do plano atingido: "Você já usou 3 de 3 aulas desta semana", com opção de comprar aula avulsa se a academia vender.
- Inadimplência: tela de bloqueio com o valor em aberto e o botão Pagar com Pix; o check-in volta a funcionar quando o pagamento é confirmado.
- Fora do prazo: horário de fechamento sempre visível no card da aula, antes de o aluno tentar.

**Concorrência.** A última vaga é reservada de forma atômica no servidor: dois alunos nunca recebem a mesma vaga, e o segundo vai para a fila com aviso.

&#91;embedded content: fluxo do check-in · 2 modos de presença\]

No modo B, se o professor não fizer a chamada no prazo, a reserva fica como não confirmada e não conta como falta. Quem está bloqueado volta ao início depois de pagar ou comprar uma aula avulsa.

## Treinos

O tipo da academia define o formato padrão: o box publica o WOD por dia e por tipo de aula, a academia monta uma ficha para cada aluno. Uma mesma unidade pode usar os dois.

**WOD do dia (box)**

- Treino em blocos: aquecimento, técnica ou força, WOD, acessório e desaquecimento.
- Cada bloco tem texto com formatação simples, tipo de resultado (tempo, rounds + reps, carga, reps, distância, calorias ou sem resultado), time cap e versões (RX, Scaled, Iniciante).
- Publicação por data e tipo de aula, com agendamento. A academia escolhe a partir de quando o aluno vê o treino (padrão: véspera às 20h).
- O professor monta a semana de uma vez e reaproveita treinos da biblioteca, incluindo os benchmarks clássicos.
- O aluno vê o WOD na home e no detalhe da aula reservada, registra o resultado (valor, RX ou Scaled, observação) e vê os resultados da turma do dia, se a academia permitir.
- Recordes pessoais (PR) por movimento, com histórico. Um resultado acima do recorde anterior é marcado como novo PR.

**Ficha individual (academia)**

- Fichas A/B/C por aluno, montadas com exercícios da biblioteca: séries, repetições, carga, descanso e observações.
- Validade da ficha (ex.: trocar em 6 semanas) e modelos reaproveitáveis entre alunos.
- O aluno marca cada exercício como feito e registra a carga usada; o histórico de carga fica no perfil.
- O professor tem uma lista de alunos com ficha vencida ou sem ficha.

**Fora do MVP:** cronômetro de WOD no app e exibição do treino na TV do box.

## Avisos e comunicação

Um aviso é um conteúdo com um ou mais formatos de exibição, um público e um período de vigência. Os formatos são combináveis no mesmo aviso, e todo aviso fica também na central de avisos do aluno.

**Formatos**

| Formato | Onde aparece | Comportamento |
| --- | --- | --- |
| Push | Notificação do sistema | Entrega única; o toque abre o destino do aviso |
| Modal | Por cima da home, ao abrir o app | Aparece uma vez por pessoa, ou até ela tocar em "Li e entendi" |
| Banner | Carrossel no topo da home | Fica enquanto o aviso estiver vigente; até 5 ativos ao mesmo tempo |
| Card na home | Bloco "Do box" na home | Fica durante a vigência e depois só na central |

**Conteúdo**

- Título (até 60 caracteres), texto (até 500, com negrito, lista e link) e imagem opcional (16:9 no banner, 4:5 no modal).
- Botão de ação opcional: abrir aula, evento, pagamento, treino ou link externo.
- Categoria com ícone e cor próprios: Geral, Aula, Evento, Pagamento, Treino e Lembrete.
- Prioridade: Normal; Importante (fixado no topo); Urgente (força o modal e ignora o horário silencioso).

**Público**

- Toda a academia, unidades, planos, tipos de aula ou horários específicos (quem reservou a aula das 7h de amanhã).
- Por situação: ativos, em atraso, plano vencendo em 7 dias, novos nos últimos 30 dias, sem presença há X dias.
- Pessoas específicas ou só a equipe.
- Antes de publicar, o editor mostra quantas pessoas vão receber.

**Agendamento e vigência**

- Publicar agora ou em data e hora; vigência até quando banner e card aparecem.
- Repetição simples para lembretes da academia (ex.: toda segunda às 7h: "Semana de avaliação física").

**Quem publica.** Quem tem a permissão de avisos publica direto, sem aprovação. O dono define essa permissão por perfil e por pessoa, e pode limitar o professor às próprias turmas.

**Métricas por aviso:** enviados, push entregues, visualizados, confirmados ("Li e entendi") e toques no botão. Para avisos importantes, a lista de quem ainda não viu permite cobrar individualmente.

**Pré-visualização.** O editor mostra o aviso em cada formato escolhido, no tema claro e no escuro, antes de publicar.

## Lembretes automáticos

Lembretes automáticos são avisos do sistema com texto padrão editável; a academia liga, desliga e ajusta o horário de cada um. O aluno pode desligar os que não são de cobrança nem urgentes.

| Lembrete | Gatilho padrão | Canais | A academia ajusta |
| --- | --- | --- | --- |
| Aula reservada | 2 h antes do início | Push | Antecedência, liga/desliga |
| Check-in obrigatório | À escolha da academia: véspera às 20h nos dias em que o aluno costuma treinar (últimas 4 semanas), ou horário fixo diário para quem não reservou | Push e card na home | Horário, regra |
| Vaga liberada na fila | Na promoção | Push | Não |
| Aula cancelada ou alterada | Imediato | Push e card | Não |
| Mensalidade vencendo | 3 dias antes e no dia | Push, card e e-mail | Dias |
| Mensalidade em atraso | 1 e 3 dias depois, e 1 dia antes do bloqueio | Push, card fixo e e-mail | Dias |
| Pagamento recusado no cartão | Imediato | Push e modal na próxima abertura | Não |
| Período pago terminando | 15 dias antes | Push e card | Dias |
| Pacote acabando | Restam 2 aulas | Push e card | Quantidade |
| Sequência em risco | Quinta às 18h, se faltam treinos para a meta da semana | Push | Dia e hora |
| Evento inscrito | 1 dia antes | Push | Antecedência |
| Conquista desbloqueada | Imediato | Modal na próxima abertura | Liga/desliga |

**Para a equipe**

- Professor: resumo da turma 30 min antes (reservas, alunos novos, aniversariantes, quem está em atraso).
- Dono: resumo diário opcional às 8h (recebido ontem, atrasos novos, aulas lotadas, alunos em risco).

**Regras gerais.** Horário silencioso padrão das 22h às 6h, exceto urgentes. Um mesmo lembrete nunca é enviado duas vezes para o mesmo evento.

## Planos, assinaturas e pagamentos

Cada academia conecta a própria conta Mercado Pago e recebe direto nela. O aluno paga com cartão recorrente ou com Pix gerado a cada cobrança, e a equipe registra o que for pago fora do app. Não há boleto.

**Conexão com o Mercado Pago**

1. O dono abre Configurações → Pagamentos → Conectar Mercado Pago e autoriza o app na conta da academia (OAuth).
2. A plataforma guarda o token de acesso criptografado e o renova automaticamente.
3. Notificações do Mercado Pago (webhooks) atualizam cada cobrança e assinatura em tempo real.
4. O estado da conexão fica visível. Se cair, novas cobranças param, o dono recebe alerta e as assinaturas existentes são listadas para revisão.

Detalhes de assinaturas, Pix e OAuth a confirmar na documentação oficial durante a integração: [OAuth e assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/security/oauth/apis-map) e [pagamentos online](https://www.mercadopago.com.br/developers/pt/docs/online-payments).

**Tipos de plano**

| Atributo | Opções |
| --- | --- |
| Tipo | Recorrente mensal; período fechado (trimestral, semestral, anual); pacote de aulas; aula avulsa |
| Limite de uso | Livre; X aulas por semana; X aulas por mês; créditos do pacote |
| Acesso | Tipos de aula e unidades incluídos |
| Pagamento do período | À vista (Pix ou cartão) ou parcelado no cartão; não há mensalidade com fidelidade |
| Validade | Dias de validade do pacote ou da aula avulsa |
| Taxa de matrícula | Opcional, cobrada no primeiro pagamento |
| Visibilidade | Disponível para contratação no app, ou só atribuído pela equipe |

**Formas de pagamento**

| Forma | Como funciona | Uso típico |
| --- | --- | --- |
| Cartão recorrente | Assinatura no Mercado Pago, cobrada automaticamente a cada ciclo, com novas tentativas em caso de recusa | Plano mensal |
| Pix avulso | A cada ciclo nasce uma cobrança com QR e copia-e-cola, vencimento e validade; a confirmação é automática | Aluno sem cartão, pacotes, eventos, aula avulsa |
| Registro manual | A equipe dá baixa com forma (dinheiro, maquininha, transferência), valor, data e comprovante opcional | Pagamento no balcão |
| Cartão à vista ou parcelado | Pagamento único do período, em 1x ou parcelado na fatura do aluno | Planos trimestral, semestral e anual; pacotes |

**Situações da assinatura**

1. **Sem plano:** conta criada, nenhum plano ativo (lead).
2. **Pendente:** plano escolhido, aguardando o primeiro pagamento.
3. **Ativa:** em dia.
4. **Em atraso:** cobrança vencida e não paga; o aluno ainda treina.
5. **Bloqueada:** atraso além do limite; check-in bloqueado até o pagamento.
6. **Cancelada** (pelo aluno ou pela equipe) ou **Encerrada** (fim do período sem renovação).

**O aluno no app (Meu plano)**

- Plano atual, uso da semana, próximo vencimento e forma de pagamento.
- Pagar agora com Pix, trocar o cartão e baixar recibos do histórico.
- Contratar um plano ou subir de plano pela vitrine da academia.
- Cancelar a recorrência, com motivo obrigatório (alimenta o painel de cancelamentos).

**Troca e cancelamento**

- Durante a vigência, o aluno só pode subir de plano. A troca vale na hora e cobra a diferença proporcional aos dias restantes.
- Descer de plano não é permitido durante a vigência; na renovação, o aluno escolhe qualquer plano.
- Num período pago (trimestral, semestral ou anual), o aluno usa o plano até a data de vencimento.
- Cancelar a recorrência interrompe as próximas cobranças. Não há reembolso, e o acesso segue até o fim do período já pago.

**A equipe no app**

- Lista de cobranças por situação, com filtros por plano, unidade e período.
- Reenviar a cobrança Pix (compartilhar link por WhatsApp), dar baixa manual, estornar pelo Mercado Pago, conceder desconto pontual ou isenção.
- Toda ação financeira fica registrada com autor, data e motivo.

A plataforma não retém dinheiro das mensalidades no MVP; a cobrança do SaaS às academias é separada (ver Painel da plataforma).

## Frequência e gamificação

A unidade de progresso é a semana: o aluno escolhe quantos dias quer treinar e vê, dia a dia, se cumpriu. Sequência, conquistas e ranking são todos derivados das presenças.

**Semana do aluno**

- Faixa de 7 dias, de segunda a domingo, sempre visível na home.
- Estados de cada dia: presença, falta em aula reservada (modo B), reserva futura, hoje e sem atividade. Cada estado tem forma própria, não só cor.
- Contador "2 de 3" ao lado da faixa, com a meta da semana.

**Meta semanal**

- Escolhida no cadastro (2 a 6 dias) e editável no perfil; a academia define o valor sugerido (padrão: 3).
- Nunca maior que o limite do plano: num plano 3x por semana, a meta vai até 3.

**Sequência**

- Conta semanas seguidas com a meta batida.
- Se a academia fechou dias da semana (feriado) e sobraram menos dias que a meta, a semana não quebra a sequência.
- Lembrete de sequência em risco na quinta (ver Lembretes automáticos).

**Conquistas (catálogo padrão)**

| Grupo | Marcos |
| --- | --- |
| Aulas | 1ª aula, 10, 25, 50, 100, 250 e 500 aulas |
| Sequência | 4, 12, 26 e 52 semanas seguidas |
| Tempo de casa | 1 mês, 6 meses, 1 ano e 2 anos de box |
| Treino | Primeiro PR registrado, 10 PRs |
| Rotina | Madrugador: 10 aulas antes das 7h |
| Comunidade | Primeiro evento do box |

A academia liga ou desliga cada conquista. Ao desbloquear, uma tela cheia de comemoração permite compartilhar uma imagem para stories com a marca do box.

**Ranking**

- Ranking mensal de presenças por unidade: os 10 primeiros e a posição do próprio aluno.
- Empate decidido pela sequência atual.
- O aluno não pode se ocultar do ranking; a academia pode desligá-lo para todos.

**Tela Evolução do aluno**

- Presenças no mês contra a meta, total de aulas, sequência atual e recorde.
- Mapa do ano com os dias treinados, no formato de calendário em grade.
- Horários mais frequentes, PRs e conquistas.

## Painel gerencial do dono

O painel responde três perguntas toda manhã: quanto entrou e ainda vai entrar, quem está indo embora e como estão as aulas. Todo indicador leva a uma lista de alunos e a uma ação.

| Bloco | Indicador | Definição | Ação a partir dele |
| --- | --- | --- | --- |
| Receita | Recebido no mês | Pagamentos confirmados no mês | Ver extrato |
| Receita | Previsto no mês | Recebido + cobranças em aberto do mês | Ver cobranças |
| Receita | Receita recorrente mensal | Valor mensal das assinaturas ativas (período fechado dividido pelos meses) | Ver evolução |
| Receita | Inadimplência | Valor e nº de alunos em atraso, por faixa: 1–5, 6–15, 16–30 e mais de 30 dias | Reenviar cobrança em lote |
| Receita | Ticket médio | Receita recorrente ÷ alunos ativos | — |
| Alunos | Ativos, novos e cancelados | Contagens do mês e taxa de cancelamento | Ver motivos de cancelamento |
| Alunos | Em risco | Ativos sem presença há 10 dias, ou com frequência 50% abaixo da média das últimas 4 semanas | Mandar aviso ou WhatsApp |
| Alunos | Vencimentos próximos | Planos e períodos pagos que vencem em 7 dias | Oferecer renovação |
| Alunos | Cadastros sem plano | Contas criadas sem plano ativo e taxa de conversão | Contatar |
| Aulas | Ocupação por horário | Mapa de calor dia da semana × horário com % das vagas usadas | Ajustar a grade |
| Aulas | Aulas lotadas e fila | Aulas que lotaram e tamanho médio da fila | Abrir horário extra |
| Aulas | Faltas (modo B) | Reservas não comparecidas por aluno e por horário | Ver alunos |
| Frequência | Média semanal | Aulas por aluno ativo por semana; % batendo a meta | — |
| Comunicação | Avisos pouco lidos | Avisos importantes com menos de 50% de visualização | Reenviar |

**Rede.** Seletor de unidade com visão consolidada e comparação entre unidades lado a lado.

**Formato.** Pensado primeiro para desktop. No celular, o dono vê uma versão "Hoje": recebido no dia, aulas do dia com ocupação e alertas. Toda lista exporta CSV.

O dono só pode acionar alunos em risco por canais que o aluno aceitou receber.

## Painel da plataforma (super-admin)

No MVP, o painel da plataforma cobre cadastro de academias, cobrança do SaaS, suporte e saúde da operação. É só para desktop e só para a equipe interna.

- **Academias:** criar organização e unidades, convidar o dono inicial, definir o tipo (box, academia, estúdio) e a situação (teste, ativa, suspensa, cancelada).
- **Cobrança do SaaS:** catálogo de planos da plataforma, faturas por academia, situação de pagamento e suspensão por atraso com aviso prévio ao dono. Preço por faixa de alunos ativos (ex.: até 50, 51 a 150, 151 a 400 e mais de 400); o meio de cobrança está em aberto.
- **Suporte:** busca de pessoa por e-mail ou celular, vínculos dela, reenvio de convite e acesso assistido à conta da academia. O acesso assistido exige consentimento do dono, é somente leitura por padrão e fica registrado.
- **Modelos globais:** formulário padrão de cadastro, textos dos lembretes, catálogo de conquistas, tipos de aula e biblioteca de movimentos.
- **Liga/desliga por academia:** recursos em teste liberados só para algumas academias.
- **Saúde da operação:** academias com Mercado Pago desconectado, falhas de webhook, pushes com erro, uso por academia (alunos ativos, check-ins por dia).
- **Auditoria:** toda ação administrativa registrada com autor, data e antes/depois.

## Configurações da academia

Toda regra deste documento é uma variável com valor padrão, então a academia funciona sem mexer em nada. As variáveis marcadas com "unidade" podem ter valor diferente por unidade.

| Grupo | Variável | Padrão | Nível |
| --- | --- | --- | --- |
| Geral | Tipo de academia | Box | Organização |
| Geral | Fuso horário | America/Sao\_Paulo | Unidade |
| Geral | Início da semana | Segunda | Organização |
| Marca | Cores, logos, abertura, login, tema padrão | Marca neutra, tema do sistema | Organização |
| Cadastro | Campos padrão e extras, termos | Formulário padrão | Organização |
| Cadastro | Aprovação do auto-cadastro pela equipe | Desligada | Organização |
| Agenda | Dias de agenda visíveis | 7 | Unidade |
| Check-in | Modo de presença | Check-in é presença | Unidade |
| Check-in | Abertura | Com a agenda visível | Unidade |
| Check-in | Fechamento | 10 min antes | Unidade |
| Check-in | Prazo para cancelar | 60 min antes | Unidade |
| Check-in | Lista de espera | Ligada, até 10 pessoas | Unidade |
| Check-in | Aulas por dia por aluno | 1 | Unidade |
| Check-in | Check-in obrigatório | Desligado | Unidade |
| Check-in | Prazo da chamada (modo B) | 2 h após o fim da aula | Unidade |
| Pagamentos | Formas aceitas | Cartão recorrente e Pix | Organização |
| Pagamentos | Contratação de plano pelo app | Ligada | Organização |
| Pagamentos | Régua de cobrança | 3 dias antes, no dia, 1 e 3 dias depois | Organização |
| Pagamentos | Bloqueio por inadimplência | Após 5 dias | Organização |
| Treinos | Formato | WOD (box) ou ficha (academia) | Unidade |
| Treinos | WOD visível a partir de | Véspera às 20h | Unidade |
| Treinos | Resultados da turma visíveis | Ligado | Unidade |
| Avisos | Quem publica avisos | Quem tiver a permissão, sem aprovação | Organização |
| Gamificação | Meta semanal sugerida | 3 | Organização |
| Gamificação | Ranking | Ligado | Unidade |
| Gamificação | Conquistas | Todas ligadas | Organização |
| Equipe | Permissões de professor e recepção | Por perfil e por pessoa da equipe | Organização |
| Notificações | Horário silencioso | 22h às 6h | Organização |
| Check-in | Critério do lembrete de check-in obrigatório | Dias habituais do aluno (ou horário fixo diário) | Unidade |

Toda mudança de configuração fica no histórico, com autor e data, e vale a partir do momento salvo.

## Navegação e mapa de telas

Cada perfil tem uma barra inferior de 5 itens no celular e uma barra lateral no desktop. A troca de box e de papel fica no avatar, sempre no mesmo lugar.

| Perfil | Abas no celular | Desktop |
| --- | --- | --- |
| Aluno | Início · Agenda · Treino · Evolução · Conta | Mesmas seções em colunas |
| Professor | Hoje · Agenda · Treinos · Alunos · Mais | Mesmas seções, lista da aula ao lado da agenda |
| Recepção | Hoje · Alunos · Cobranças · Agenda · Mais | Uso principal; cadastro rápido sempre à mão |
| Dono | Painel · Alunos · Financeiro · Agenda · Mais | Uso principal; Mais vira itens da barra lateral |
| Super-admin | — | Academias · Cobrança SaaS · Suporte · Saúde · Modelos globais |

**Home do aluno, de cima para baixo**

1. Pendência de pagamento, quando houver atraso (sempre acima de tudo).
2. Banners de avisos vigentes.
3. Próxima aula: horário grande, tipo, professor, vagas e o botão de check-in (ou contagem regressiva se já reservada).
4. Semana: faixa de 7 dias, meta e sequência.
5. WOD de hoje ou ficha do dia.
6. Do box: cards de avisos e próximos eventos.

Os itens 3 a 5 cabem na primeira tela de um celular de 6,1" sem rolar.

**Inventário de telas por perfil**

- **Comuns:** abertura com marca, Encontre seu box, login, recuperação de senha, troca de box e papel, central de avisos, preferências de notificação, estados (sem internet, sem permissão, vazio, erro, manutenção).
- **Aluno:** cadastro (passos), Início, Agenda (semana e dia), detalhe da aula, check-in confirmado, fila de espera, bloqueio por limite ou inadimplência, Treino do dia, registrar resultado, PRs, ficha, Evolução, conquista desbloqueada, ranking, eventos (lista, detalhe, inscrição), Meu plano, vitrine de planos, pagamento com Pix, pagamento com cartão, histórico e recibos, perfil e dados.
- **Professor:** Hoje (aulas do dia), aula (lista, chamada, encaixe, WOD), Agenda, criar e editar WOD, biblioteca, fichas, Alunos (lista e perfil com frequência, situação do plano e ficha), criar aviso, aula extra e evento (se permitido).
- **Recepção:** Hoje (aulas, vencimentos, aniversariantes), cadastro rápido e convite, perfil do aluno, Cobranças (baixa manual, reenviar Pix), encaixe em aula, avisos.
- **Dono:** Painel, Alunos, Financeiro (cobranças, assinaturas, planos, conexão Mercado Pago), Agenda (grade, exceções, aulas extras, eventos), Avisos (criar, lista, métricas), Treinos, Equipe e permissões, Marca (editor com pré-visualização), Cadastro (formulário e campos extras), Regras, Unidades.
- **Super-admin:** Academias (lista, detalhe, criar), Cobrança SaaS, Suporte, Saúde, Modelos globais, Auditoria.

## Fluxos principais

Doze fluxos cobrem o uso diário dos quatro perfis e da plataforma. Eles são a base do mapa de fluxos e dos protótipos de tela.

**F1. Aluno: primeiro acesso por convite**

1. Recebe o link no WhatsApp e toca.
2. O app (ou o PWA) abre com a marca do box e os dados já preenchidos.
3. Verifica o celular com código e cria a senha.
4. Completa CPF, perfil de treino e campos extras.
5. Aceita termos; o plano já vem atribuído e ele paga (Pix ou cartão) ou deixa para a recepção.
6. Autoriza notificações e cai na home com a próxima aula.

**F2. Aluno: check-in na aula (modo A)**

1. Na home, toca em Check-in no card da próxima aula, ou escolhe outra na Agenda.
2. O app confirma na hora: tela de check-in feito com horário, vagas e o WOD.
3. A faixa da semana mostra o dia marcado e o contador da meta sobe.
4. Até o prazo de cancelamento, o card mostra Cancelar check-in.

**F3. Aluno: fila de espera**

1. A aula está lotada; ele toca em Entrar na fila e vê a posição.
2. Alguém cancela; ele é promovido e recebe push "Sua vaga das 18h está garantida".
3. Se o check-in fechar antes, recebe aviso de que não houve vaga.

**F4. Aluno: pagar atraso e desbloquear**

1. Ao abrir o app, vê o bloqueio com o valor em aberto.
2. Toca em Pagar com Pix, copia o código e paga no banco.
3. A confirmação chega em segundos; o bloqueio some e o check-in volta.

**F5. Professor: aula com chamada (modo B)**

1. Em Hoje, abre a aula das 7h e vê a lista de reservas com foto.
2. Marca presentes com um toque; encaixa quem chegou sem reserva.
3. Fecha a lista; quem não foi marcado vira falta.

**F6. Professor: publicar a semana de WODs**

1. Em Treinos, escolhe a semana e o tipo de aula.
2. Monta cada dia em blocos, copiando da biblioteca quando quiser.
3. Agenda a publicação (padrão: véspera às 20h) e salva.

**F7. Dono: aviso combinado**

1. Em Avisos, cria "Box fechado no feriado".
2. Marca Push, Modal e Banner; prioridade Importante.
3. Escolhe o público (toda a unidade) e a vigência; confere a pré-visualização e o número de destinatários.
4. Publica e acompanha visualizações e confirmações.

**F8. Dono: configurar a marca**

1. Em Marca, envia logo e símbolo e escolhe a cor primária.
2. A pré-visualização mostra abertura, login, home e check-in em claro e escuro; um aviso aparece se o contraste foi ajustado.
3. Publica; todos os alunos veem a nova marca na próxima abertura.

**F9. Dono: conectar Mercado Pago e criar plano**

1. Em Financeiro, conecta a conta Mercado Pago e autoriza.
2. Cria o plano "3x por semana": mensal, limite de 3 aulas, cartão e Pix, visível no app.
3. O plano aparece na vitrine do app para os alunos.

**F10. Recepção: aluno novo no balcão**

1. Em Alunos, toca em Novo aluno e preenche nome, celular e plano.
2. Registra o primeiro pagamento em dinheiro.
3. O aluno recebe o link para criar senha; já sai com check-in na próxima aula.

**F11. Dono: feriado na grade**

1. Em Agenda → Exceções, marca o dia como fechado (ou só alguns horários).
2. O app lista as reservas afetadas e envia aviso automático a esses alunos.
3. A semana com feriado não quebra a sequência de ninguém.

**F12. Super-admin: nova academia**

1. Cria a organização, o tipo e a primeira unidade.
2. Atribui o plano do SaaS e convida o dono.
3. O dono recebe o link e entra numa configuração guiada: marca, Mercado Pago, grade, planos e equipe.

## Direção visual

A linguagem visual vem do box real: quadro do WOD, giz, anilhas e placar. A cor da academia é o único acento forte de cada tela, e os números (horário, vagas, dias, sequência) são os protagonistas.

**Referências analisadas**

| Referência | Levar | Descartar |
| --- | --- | --- |
| [Fitness Application Design (Figma)](https://www.figma.com/design/fBufO9e0zjdlBFNH7wwQ4g/Fitness-Application-Design---Prototypes--Community-?node-id=0-1) | Títulos condensados em caixa alta; cadastro em passos com "Passo X de N" e Pular; faixa horizontal de dias; tela de lembrete com horário e chave; lista de notificações | Home em catálogo de exercícios; refeições, macros e favoritos de comida; paywall premium genérico; fotos de banco de imagens |
| [Fitness App 50+ Screen (Figma)](https://www.figma.com/design/5eMxdXzDNQ4QdOcb7gDiKX/Fitness-App---50--Screen----Community-?node-id=0-1) | Uma pergunta por tela com numeral gigante; cabeçalho escuro com cantos arredondados embaixo; notificações com ícone em quadrado colorido por tipo; estados de erro com objeto 3D; tela escura de conclusão com 3 números | Chat e coach de IA, avatares, nutrição, calorias, hidratação, batimentos, "score" de saúde |

**Princípios**

1. **Uma cor de ação por tela.** A primária da academia marca só o que se toca ou o que importa agora: check-in, pagar, confirmar.
2. **Números grandes.** Horário da aula, vagas, dias na semana e sequência em numerais condensados e tabulares, como placar de box.
3. **Escuro de verdade.** No tema escuro, preto quase puro e cinzas grafite; sem gradientes decorativos.
4. **Fotos só da academia.** Imagens enviadas pelo dono (turma, espaço, eventos). Sem foto, a tela usa tipografia e grafismos, nunca banco de imagens.
5. **Grafismos de box.** Textura sutil de giz em momentos de conquista, faixas inspiradas na fita de chão, cores de anilha nas conquistas.
6. **Estados com objetos de box.** Anilha, kettlebell, cone e cadeado de armário nos estados de vazio, erro, bloqueio e sem internet.
7. **Densidade útil.** A home cabe próxima aula, semana e treino sem rolar.
8. **Movimento curto e com função.** O check-in confirma com um "carimbo" de 300 ms e vibração leve; nada se anima em loop.

**Tipografia**

- Títulos e numerais: Barlow Condensed, pesos 600 a 800, sempre em caixa alta nos títulos.
- Texto: Barlow, pesos 400 a 600.
- Números sempre tabulares, para que contadores e horários não "pulem".

**Não fazer**

- Gradientes roxo-azul, vidro fosco (glassmorphism) e brilhos.
- Todos os cards iguais com a mesma sombra difusa.
- Emojis no lugar de ícones, ilustrações 3D genéricas, mascotes.
- Modelos sem camisa em cada card, textos motivacionais de efeito.
- Mais de uma cor forte competindo na mesma tela.

**Componentes para desenhar primeiro:** card de aula com todos os estados, faixa da semana, botão de check-in, etiqueta de situação de pagamento, aviso nos 4 formatos, numeral de placar e lista de chamada.

## Design e protótipo

O design deste PRD está em dois artefatos:

- [Design system Burpay Gym](https://claude.ai/artifact/SqkmHastpoMNWTLLyP2m4j): tokens nos temas escuro e claro, guia da marca, 18 componentes com guia e preview.
- [Canvas de fluxos e telas](https://claude.ai/artifact/9CKVBy4YgZdvSEzNoYAeY2): 66 telas clicáveis por perfil, mapa de fluxos e biblioteca de componentes. As telas leem as cores dos tokens, então cada uma vira outra academia trocando só o tema.

| Perfil | Telas | Páginas do canvas |
| --- | --- | --- |
| Aluno | 37 | App do aluno · acesso e cadastro · exceções de aula · treino e evolução · avisos e eventos · conta e plano |
| Professor | 8 | App do professor |
| Recepção | 3 | App da recepção |
| Dono no celular | 2 | App do dono |
| Dono no desktop | 12 | Desktop do dono · gestão · configuração |
| Super-admin | 4 | Super-admin |

**Propostas do design a validar.** Detalhes que o PRD ainda não fixava e que as telas assumem:

- O plano mensal renova no dia da assinatura. O upgrade cobra a diferença de preço vezes os dias que faltam no ciclo, divididos pelos dias do ciclo.
- O bloqueio por atraso é configurável em dias; as telas usam 5.
- A confirmação na véspera vale só nos horários que o dono marcar, com prazo até 22:00.
- Conquistas em quatro níveis por família, nas cores das anilhas. Aulas: 10, 50, 100, 250. Semanas na meta: 4, 8, 12, 26.
- O suporte da Burpay entra no painel de uma academia só com permissão do dono, por 2 horas, e o acesso fica no histórico.

## Plataformas: celular, PWA e desktop

Um único projeto web responsivo atende celular, PWA e desktop; o app das lojas é esse mesmo projeto empacotado. A stack técnica será definida pelo time de engenharia.

| Faixa de largura | Layout | Uso principal |
| --- | --- | --- |
| Até 599 px | Barra inferior de 5 itens, uma coluna | Aluno e professor |
| 600 a 1023 px | Barra lateral recolhida, duas colunas | Recepção em tablet, professor na aula |
| 1024 px ou mais | Barra lateral fixa, até três colunas | Dono, recepção e super-admin |

**PWA**

- Instalável, com nome curto, ícone e cor da academia vindos do link do box (manifesto por academia).
- No iPhone, o push do PWA só funciona depois de adicionado à tela de início. O app guia o aluno nesse passo com instruções visuais e explica o motivo (lembretes de aula e de vencimento).

**App das lojas.** Um único app para todas as academias, com push nativo e abertura por link (o link do box abre o app se ele estiver instalado).

**Sem conexão.** Agenda, WOD do dia e Meu plano ficam em cache para leitura. Check-in e pagamento exigem conexão, e a tela diz isso com clareza.

## Requisitos não funcionais

Privacidade, isolamento entre academias e confiabilidade do check-in e da cobrança são requisitos de lançamento, não melhorias futuras.

- **LGPD:** cada dado tem finalidade declarada. Dados de saúde são sensíveis e pedem consentimento específico, separado dos termos. O aluno pode exportar e pedir exclusão dos dados, respeitando a guarda obrigatória dos registros financeiros.
- **Isolamento:** dados separados por organização. Uma academia nunca vê dados que o aluno tem em outra.
- **Pagamentos:** dados de cartão nunca passam pelos servidores da plataforma (tokenização no Mercado Pago). Tokens de acesso das academias guardados criptografados.
- **Permissões:** checadas no servidor, nunca só na interface. Verificação em duas etapas para dono e super-admin.
- **Auditoria:** ações financeiras, de permissão e de configuração registradas com autor, data e valores antes/depois.
- **Vagas:** reserva atômica da última vaga; nenhuma aula passa do limite sem um encaixe explícito da equipe.
- **Notificações:** push nativo no app e Web Push no PWA, preferências por categoria, horário silencioso e nenhum envio duplicado.
- **Desempenho:** check-in confirmado na tela em menos de 1 s (confirmação otimista com reconciliação); home carregada em menos de 2 s em 4G.
- **Pagamentos confiáveis:** webhooks reprocessados em caso de falha e conciliação diária com o Mercado Pago.
- **Fuso horário:** todas as regras de horário calculadas no fuso da unidade.
- **Acessibilidade:** WCAG 2.2 AA, alvos de toque de pelo menos 44 px, suporte a fonte ampliada e leitor de tela.
- **Idioma:** português do Brasil no MVP, com todos os textos fora do código para tradução futura.

## Fora do MVP

Os itens abaixo ficaram de fora do lançamento, mas o modelo de dados já os prevê para não exigir retrabalho.

| Item | Fase prevista | Observação |
| --- | --- | --- |
| Wellhub e TotalPass | 2 | Vínculo do tipo agregador já existe; falta a validação por API |
| Pix Automático | 2 | Avaliar suporte no Mercado Pago |
| Outros gateways (Asaas, Pagar.me, Efí) | 2 | Camada de pagamento já abstrata |
| Trancamento de plano | 2 | Empurra o vencimento por X dias |
| Penalidade por falta | 2 | Bloqueio de reservas ou desconto de crédito |
| Cronômetro de WOD e tela de TV do box | 2 | Modo TV com WOD e check-ins da próxima aula |
| Campos condicionais no cadastro | 2 | Mostrar um campo conforme outra resposta |
| Cupons e promoções | 2 | Desconto por período ou por código |
| WhatsApp como canal de aviso | 2 | Hoje o WhatsApp é só compartilhamento manual |
| Tipografia escolhível pela academia | 2 | 2 ou 3 pares de fontes curados |
| App próprio nas lojas por academia | 3 | Mesma base, publicação por academia |
| Loja de produtos no app | 3 | Suplementos, roupas, ingressos |

## Perguntas em aberto

Quatro pontos seguem em aberto, e nenhum deles bloqueia o design.

- [ ] **Nome Burpay Gym:** busca no INPI (classes 9, 41 e 42) e checagem de domínios (.com, .com.br, .app).
- [ ] **Cobrança do SaaS:** meio de pagamento das academias e valores de cada faixa de alunos ativos.
- [ ] **Stack técnica:** framework web e forma de empacotar para as lojas.
- [ ] **Pix Automático (fase 2):** confirmar o suporte no Mercado Pago.
