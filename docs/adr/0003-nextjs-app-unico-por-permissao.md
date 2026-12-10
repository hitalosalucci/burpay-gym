# 0003. Next.js App Router, um app para todos os perfis

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O produto tem cinco perfis: aluno, professor, recepção, dono e super-admin. O aluno usa o celular; o dono usa celular e desktop; o super-admin usa desktop. Cada academia tem marca própria (nome, ícone, cores), que precisa chegar pronta do servidor para a instalação do PWA mostrar a academia certa na tela de início.

## Decisão

- **Next.js 16 com App Router**, **React 19** e **TypeScript**, no app `frontend/apps/web`.
- **Um app só.** O que separa os perfis é a permissão da pessoa na academia (ADR 0014), não o app nem o endereço.
- Turbopack, que é o padrão do Next.js 16, em desenvolvimento e build.
- Grupos de rota por área. Cada área tem o próprio layout (shell):

```
frontend/apps/web/src/app/
├─ (plataforma)/              burpay.app: "Encontre sua academia", páginas públicas
│  └─ layout.tsx              root layout da plataforma
├─ [academia]/                tudo que pertence a uma academia (ADR 0004)
│  ├─ layout.tsx              root layout da academia: <html> com marca e tema (ADR 0006)
│  ├─ manifest.webmanifest/   manifest do PWA desta academia (ADR 0005)
│  ├─ (publico)/              boas-vindas, entrar, convite, cadastro, instalar
│  ├─ (aluno)/                início, agenda, treino, evolução, plano, avisos, conta
│  ├─ (equipe)/               professor/…, recepcao/…
│  └─ (gestao)/               painel/… (dono; responsivo celular e desktop)
└─ admin/                     super-admin
   └─ layout.tsx              root layout do admin
```

- **Vários root layouts**, sem `app/layout.tsx` global: plataforma, academia e admin têm cada um o seu `<html>`. Assim o layout da academia escreve `data-theme`, `data-corners` e as variáveis de cor direto no `<html>`, já no HTML do servidor. Navegar entre root layouts recarrega a página, o que é aceitável: trocar de academia ou ir para o admin é raro.
- **Server Components** montam o shell, a marca e os dados estáveis da academia (regras, planos, modalidades). **Client Components** cuidam das telas interativas: agenda, check-in, fila, formulários.
- O mapa completo de telas e rotas por perfil está em [`ARQUITETURA.md`](../frontend/ARQUITETURA.md#6-mapa-de-rotas).
- **Slugs reservados** não podem ser usados como academia: `admin`, `api`, `c`, `entrar`, `_next`, `sw.js`, `manifest.webmanifest`, `static`, `assets`, `ajuda`, `termos`, `privacidade`. A lista vive em `@burpay/contracts`.
- Sem sessão, o `/` da academia redireciona para `/boas-vindas` (abertura do box). Com sessão, o `/` é o início do aluno; para os outros perfis, redireciona para `/professor`, `/recepcao` ou `/painel`, conforme o perfil ativo.

## Alternativas consideradas

- **Vite + React (SPA)** — mais simples, mas nome, ícone e cor por academia exigiriam uma função extra no servidor para reescrever o HTML. É justamente o que o Next.js faz por padrão.
- **React Router v7 (framework)** — servidor enxuto, mas com menos peças prontas para PWA e metadados.
- **Um app por público** — rejeitado no ADR 0002.

## Consequências

- O código de cada área é dividido por rota automaticamente: o aluno não baixa o código do painel.
- Um deploy só e uma configuração de PWA para manter.
- Cada root layout precisa importar fontes e estilos globais. Isso fica num componente compartilhado `<DocumentoBase>`.
- Server Components não leem dados que o usuário altera no modo simulado (ADR 0011), para não haver duas fontes de verdade.

## Como saber que está sendo seguida

- Nenhum `app/layout.tsx` na raiz de `app/`.
- Toda página fica dentro de um dos grupos acima, e toda página com dado privado checa permissão (ADR 0014).
