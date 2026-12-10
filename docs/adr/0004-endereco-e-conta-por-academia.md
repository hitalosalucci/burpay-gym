# 0004. Endereço da academia (subdomínio ou caminho) e conta por academia

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend e compartilhado
- **Decisores:** time Burpay Gym

## Contexto

O Burpay Gym é white-label: cada academia (box) tem endereço próprio, e os alunos chegam por um link que o box manda. O super-admin escolhe, para cada academia, se o endereço é um **subdomínio** (`usinabox.burpay.app`) ou um **caminho no domínio principal** (`burpay.app/usinabox`).

O box nunca divulga o domínio principal puro. Quem cai em `burpay.app` sem caminho chegou por fora do link do box e vê a tela de busca (código ou nome do box).

As contas pertencem à academia. A mesma pessoa pode ter logins separados em boxes diferentes, inclusive com o mesmo e-mail ou celular.

## Decisão

### Modelo (em `@burpay/contracts`)

```ts
type ModoEndereco = 'subdominio' | 'caminho';

interface EnderecoAcademia {
  slug: string;          // "usinabox": minúsculas, números e hífen; não pode estar em SLUGS_RESERVADOS
  codigo: string;        // "USINA": código curto para a busca no domínio principal
  modo: ModoEndereco;    // escolhido no super-admin
}
```

Domínio próprio da academia (por exemplo `app.usinabox.com.br`) **não entra na v1**. O modelo deixa espaço para um campo `dominioProprio` no futuro.

### Resolução da academia no `proxy.ts`

No Next.js 16, o antigo `middleware.ts` passou a se chamar `proxy.ts` e roda em Node. Ele decide a academia de cada requisição:

| Requisição | Academia em modo `subdominio` | Academia em modo `caminho` |
|---|---|---|
| `usinabox.burpay.app/agenda` | serve: rewrite interno para `/usinabox/agenda` | redireciona 308 para `burpay.app/usinabox/agenda` |
| `burpay.app/usinabox/agenda` | redireciona 308 para `usinabox.burpay.app/agenda` | serve como está |
| `burpay.app/` | tela de busca da plataforma (código ou nome do box) | idem |
| `burpay.app/c/USINA` | redireciona para o endereço da academia do código | idem |
| `admin.burpay.app/...` | área do super-admin (rewrite para `/admin/...`) | idem |
| slug ou código inexistente | página "Box não encontrado" com a busca | idem |

- Dentro do app, toda rota de academia mora em `app/[academia]/...` (ADR 0003). O endereço visível muda; a rota interna é sempre a mesma.
- Links internos **nunca** são montados à mão. Use o helper `rotaDaAcademia(caminho)` e o componente `<LinkAcademia href="/agenda">`, que geram `/agenda` (subdomínio) ou `/usinabox/agenda` (caminho) conforme o modo.
- O `proxy.ts` também redireciona quem não tem sessão para o `/entrar` **da mesma academia**.
- **Origem dos dados de endereço:** hoje a fixture de academias em `@burpay/mocks`. Depois, um endpoint do backend (`GET /plataforma/academias/resolver?host=&caminho=`) com cache curto (60 s).
- **Desenvolvimento local:** `usinabox.localhost:3000` simula o modo subdomínio (funciona no Chrome e no Firefox); `localhost:3000/usinabox` simula o modo caminho; `admin.localhost:3000` abre o admin. A variável `NEXT_PUBLIC_DOMINIO_RAIZ` define o domínio (`localhost:3000` em dev, `burpay.app` em produção).

### Tela de busca no domínio principal

- Só aparece em `burpay.app/` (e em "Box não encontrado").
- Busca por **código** ou **nome** do box. **Sem QR code na v1.**
- O texto fala com o aluno em termos de box e acesso. Não fala de "marca" (palavra do painel do dono e do super-admin, não do aluno).

### Conta por academia

- `Usuario` pertence a **uma** academia. E-mail e celular são únicos **dentro** da academia, não na plataforma.
- A mesma pessoa em dois boxes tem duas contas, com senhas ou códigos, sessões e dados separados. Isso vale para alunos e para equipe.
- O super-admin tem conta da plataforma, separada das contas de academia, e só entra por `admin.burpay.app`.
- **Sessão:** cookie `httpOnly`, `Secure`, `SameSite=Lax`.
  - Modo subdomínio: cookie só do host (sem atributo `Domain`).
  - Modo caminho: cookie com `Path=/<slug>`, para que sessões de boxes diferentes no mesmo domínio não se misturem.
- **Não existe "trocar de academia" dentro do app.** Cada academia é um endereço e, no celular, um app instalado à parte. Dentro da mesma academia, uma conta pode ter mais de um perfil (ex.: professor que também treina), e aí existe "trocar de perfil" (ADR 0014).

## Alternativas consideradas

- **Só subdomínio** — atende o white-label, mas tira do super-admin a opção do caminho, útil para boxes que não querem configurar nada.
- **Só caminho** — simplifica DNS e certificados, mas todos os boxes dividem a mesma origem e o mesmo ícone padrão até instalar.
- **Conta única na plataforma com vínculos por academia** — facilita trocar de box, mas mistura dados entre boxes, exige consentimento entre academias e vai contra o modelo white-label. Rejeitada.
- **QR code na busca** — adiado. O link com código cobre o caso de uso inicial.

## Consequências

- Cada academia, nos dois modos, gera um PWA instalável próprio, com nome e ícone do box (ADR 0005).
- Mudar o modo de uma academia no super-admin muda o endereço canônico. Os links antigos continuam funcionando pelos redirecionamentos 308, mas o aluno que já instalou o app precisa reinstalar. O super-admin deve avisar isso antes de salvar.
- O `proxy.ts` é ponto crítico: precisa de testes de unidade para cada linha da tabela acima.
- No protótipo, precisam de revisão: os textos da tela de busca (Encontre), a tela "Trocar de box ou de perfil" (fica só a troca de perfil) e o texto "Uma conta para todos os boxes".

## Como saber que está sendo seguida

- Testes do `proxy.ts` cobrem a tabela de resolução, slugs reservados e cookies por modo.
- Regra de lint proíbe `href="/` literal dentro de `app/[academia]`; links usam `<LinkAcademia>`.
- E2E (ADR 0015) roda os fluxos principais nos dois modos: Usina em subdomínio, Maré em caminho.
