# 0020. Rotas do app em inglês

- **Status:** Proposto
- **Data:** 2026-12-11
- **Área:** frontend e compartilhado
- **Decisores:** dono do produto (pedido direto), a revisar pelo time Burpay Gym

## Contexto

O mapa de rotas da [arquitetura](../frontend/ARQUITETURA.md#6-mapa-de-rotas) nasceu em português (`/agenda`, `/painel/financeiro`, `/recepcao/baixa`). O produto pediu os endereços em inglês:

- o mesmo app vai para academias fora do Brasil depois da v1;
- o backend (fase 2) expõe a API em inglês, e as rotas do app espelham os recursos;
- endereços em inglês evitam acento e cedilha na barra do navegador e nos links compartilhados.

Os textos de tela continuam só em português do Brasil ([0019](0019-navegadores-acessibilidade-desempenho.md)). Esta decisão muda só o que aparece na URL.

## Decisão

1. **Caminhos em inglês**, minúsculas, palavras separadas por hífen. As pastas de rota em `frontend/apps/web/src/app/**` seguem o mesmo nome.
2. **Parâmetros de busca em inglês** (`?day=`, `?class=`, `?sheet=`) e **valores que são palavras** também (`?sheet=attendees`, `?status=overdue`). Ids e datas ficam como estão.
3. **Fica em português:** textos de tela, nomes de componentes, hooks, pastas fora de `app/` (`features/agenda`, `data/gestao`), contratos e regras. Só a URL muda.
4. **Mapa** (rota interna; no modo caminho ganha o prefixo `/<slug>`):

   | Antes | Depois |
   |---|---|
   | `/boas-vindas` | `/welcome` |
   | `/entrar` | `/sign-in` |
   | `/convite/[codigo]` | `/invite/[code]` |
   | `/cadastro/{conta,dados,saude,meta,plano,pagamento,notificacoes}` | `/sign-up/{account,details,health,goal,plan,payment,notifications}` |
   | `/instalar` | `/install` |
   | `/agenda` | `/schedule` |
   | `/aulas/[id]` · `/confirmar` · `/limite` | `/classes/[id]` · `/confirm` · `/limit` |
   | `/treino` · `/ficha` · `/resultado/[aulaId]` | `/workout` · `/program` · `/result/[classId]` |
   | `/evolucao` · `/recordes` · `/conquistas/[id]` | `/progress` · `/records` · `/achievements/[id]` |
   | `/plano` · `/trocar` · `/cancelar` | `/plan` · `/change` · `/cancel` |
   | `/avisos` · `/avisos/[id]` | `/notices` · `/notices/[id]` |
   | `/eventos` · `/eventos/[id]` | `/events` · `/events/[id]` |
   | `/conta` · `/dados` · `/meta` · `/preferencias` · `/perfil` | `/account` · `/details` · `/goal` · `/preferences` · `/profile` |
   | `/professor` · `/agenda` · `/aulas/[aulaId]` · `/chamada` · `/wod` · `/alunos/[contaId]` · `/ficha` | `/coach` · `/schedule` · `/classes/[classId]` · `/attendance` · `/wod` · `/students/[accountId]` · `/program` |
   | `/recepcao` · `/cadastro` · `/baixa` | `/front-desk` · `/sign-up` · `/payment` |
   | `/equipe/conta` | `/staff/account` |
   | `/painel` | `/dashboard` |
   | `/painel/{agenda,alunos,avisos,avisos/novo,eventos,financeiro,planos,regras,formulario,equipe,marca,unidades,mais}` | `/dashboard/{schedule,students,notices,notices/new,events,finance,plans,rules,sign-up-form,team,brand,locations,more}` |
   | `admin.` `/academias/nova` · `/cobranca` · `/saude` · `/entrar` | `admin.` `/gyms/new` · `/billing` · `/health` · `/sign-in` |

5. `/c/CODIGO` (código do box) e `/admin` não mudam.
6. **Slugs reservados** (`SLUGS_RESERVADOS` em `@burpay/contracts`) passam a incluir os caminhos públicos novos (`sign-in`, `welcome`, `sign-up`, `invite`, `install`) e mantêm os antigos, para nenhuma academia ocupar um endereço que já circulou.
7. **Endereços antigos redirecionam** com 308 para o novo (tabela `ROTAS_ANTIGAS` em `lib/endereco`), para links de convite, avisos e atalhos de app já instalados.

## Alternativas consideradas

- **Manter em português** — contraria o pedido do produto e a API em inglês da fase 2.
- **Traduzir só os caminhos e deixar os parâmetros em português** — URL meio a meio (`/schedule?dia=`), mais difícil de ler e de documentar.
- **Traduzir também pastas, componentes e hooks** — mexe no código inteiro sem ganho para quem usa o app; o time escreve o código em português.
- **Sem redirecionar o antigo** — quebra convites e atalhos já enviados; o custo do 308 é uma tabela.

## Consequências

- Links internos continuam por `<LinkAcademia>` e `rotaDaAcademia()` ([0004](0004-endereco-e-conta-por-academia.md)); só mudam as strings.
- O mapa de rotas da arquitetura, o índice de telas do design e os E2E passam a usar os nomes novos.
- O `start_url` do manifest é a raiz da academia e não muda; links antigos guardados no celular passam pelo 308.
- Telas novas: pasta de rota em inglês desde o início.

## Como saber que está sendo seguida

- Teste do `proxy` cobre os redirecionamentos de `ROTAS_ANTIGAS` e as rotas públicas novas.
- E2E navegam só pelos caminhos novos.
- Revisão de PR: pasta nova em `app/` com nome em português é rejeitada.
