# 0014. Sessão simulada e permissões por perfil

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend e compartilhado
- **Decisores:** time Burpay Gym

## Contexto

O mesmo app atende aluno, professor, recepção, dono e super-admin (ADR 0003). As contas pertencem a uma academia (ADR 0004). O backend, que vai emitir a sessão de verdade, vem depois. Precisamos navegar por todos os perfis desde já, com as mesmas regras de acesso que valerão em produção.

## Decisão

### Perfis e permissões (em `@burpay/contracts/permissoes`)

- Perfis da academia: `aluno`, `professor`, `recepcao`, `dono`. Perfil da plataforma: `superadmin`.
- Uma conta pode ter **mais de um perfil na mesma academia** (ex.: professor que também treina). A sessão guarda o **perfil ativo**; a conta mostra "Trocar de perfil" quando há mais de um. Cada perfil abre o seu shell (aluno, equipe ou gestão).
- Permissões são verbos sobre recursos. Exemplos:
  - `agenda:ver`, `checkin:fazer`, `checkin:encaixar`;
  - `chamada:marcar`, `wod:editar`, `alunos:ver`, `alunos:editar`;
  - `financeiro:ver`, `pagamentos:baixar`, `avisos:publicar`, `eventos:gerenciar`;
  - `regras:editar`, `marca:editar`, `equipe:gerenciar`;
  - `academias:gerenciar` (só super-admin).
- `PERMISSOES_POR_PERFIL` define o padrão. Cada academia pode **liberar ou bloquear** algumas permissões por perfil. Exemplo do protótipo: o dono decide se professor vê o financeiro.
- Uma função só decide: `pode(sessao, permissao)`, a partir do perfil ativo e das liberações da academia. Telas e componentes nunca checam o nome do perfil.

### Onde a permissão é checada

1. **`proxy.ts`:** sem sessão nas áreas privadas → `/entrar` da mesma academia.
2. **Layout de cada grupo** (`(aluno)`, `(equipe)`, `(gestao)`, `admin`): sem a permissão de entrada da área → página "Sem acesso", com o texto do protótipo ("Só o dono da {academia} libera esta área.").
3. **Página:** checa a permissão específica antes de buscar dados.
4. **Componentes:** `<SePode permissao="financeiro:ver">` só esconde ou desabilita botões e valores.

Esconder no frontend é conveniência. A segurança de verdade será do backend, que repete a checagem em cada endpoint.

### Sessão simulada (fase de mocks)

- Interface `SessaoService` com `entrar(celular)`, `confirmarCodigo(codigo)`, `atual()` e `sair()`. A versão mock aceita qualquer celular das fixtures e o código `123456`.
- A rota `app/api/dev/sessao/route.ts` grava o cookie `burpay_sessao` (`httpOnly`, assinado com um segredo de desenvolvimento) com o id da conta. Escopo do cookie conforme o modo de endereço (ADR 0004). Essa rota só existe quando `NEXT_PUBLIC_DADOS_SESSAO=mock`.
- **Pessoas de exemplo** em `@burpay/mocks`, por academia: um aluno com sequência e check-ins, um aluno novo (1ª aula), um professor, uma recepção e um dono. Há também um super-admin da plataforma.
- **Barra de desenvolvimento**: botão flutuante, só com `NEXT_PUBLIC_BARRA_DEV=1`, nunca em produção. Permite:
  - trocar a pessoa logada (e com isso o perfil);
  - ir para outra academia de exemplo;
  - ajustar o relógio simulado;
  - ligar falhas (próximo check-in falha, sem internet, pagamento recusado);
  - zerar os dados simulados.

### Fase 2

- O backend emite a sessão (cookie `httpOnly`, `Secure`, `SameSite=Lax`, escopo do ADR 0004) e devolve permissões efetivas em `GET /sessao`. O `SessaoService` HTTP troca o mock sem mexer em telas.
- Login real por código no celular (SMS ou WhatsApp) é decisão do backend, com ADR próprio.

## Alternativas consideradas

- **Auth.js já configurado** — fluxo real de sessão desde já, mas com mais configuração agora e acoplado a decisões do backend que ainda não existem.
- **Provedor pronto (Clerk etc.)** — custo mensal, menos controle do visual do login e conflito com contas por academia no modelo white-label.

## Consequências

- Todos os perfis e academias de exemplo podem ser percorridos em minutos, o que serve para revisão de design e testes E2E.
- A tabela de permissões vira documentação viva do que cada perfil faz.
- A barra de desenvolvimento precisa de cuidado para nunca ir para produção.

## Como saber que está sendo seguida

- Testes de unidade de `pode()` para cada perfil e para as liberações por academia.
- Lint proíbe comparar `perfil ===` fora de `@burpay/contracts/permissoes`.
- O build de produção falha se `NEXT_PUBLIC_BARRA_DEV` ou `NEXT_PUBLIC_DADOS_SESSAO=mock` estiverem ligados com `NODE_ENV=production` e sem a variável `PERMITIR_MOCK_EM_PRODUCAO`, que só existe para prévias.
