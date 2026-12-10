# 0006. Marca da academia em tempo de execução: tokens, temas e cores calculadas

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O Design System Burpay Gym define tokens em três camadas: plataforma, tema (escuro e claro) e marca. O dono escolhe cor principal, cor secundária, tema, cantos, logo e nomes. O protótipo já calcula, a partir da cor principal:

- a cor do texto sobre ela (`--on-accent`);
- uma tinta legível sobre o fundo (`--accent-ink`, contraste mínimo de 4,5:1);
- um fundo suave (`--accent-soft`).

Tudo isso precisa chegar no primeiro HTML, sem a tela abrir por um instante com a cor de outra academia.

## Decisão

### Pacote `@burpay/tokens`

```
frontend/packages/tokens/
├─ tokens.json            cópia do Design System (fonte da verdade: artefato DS Burpay Gym)
├─ scripts/gerar.ts       tokens.json → dist/tokens.css + dist/tokens.ts
├─ src/marca.ts           calcularMarca(): porta do burpayBrand() do protótipo
├─ src/contraste.ts       luminância, razão de contraste, mistura de cores
└─ src/marca.test.ts
```

- `dist/tokens.css` tem:
  - `:root` com os tokens da plataforma (espaço, tipografia, `streak`, status, avatares, anilhas);
  - `[data-theme="escuro"]` e `[data-theme="claro"]` com as superfícies e textos;
  - `[data-corners="suaves"]` e `[data-corners="arredondados"]` com `--r-card`, `--r-ctl` e `--r-day`.
- `calcularMarca(entrada)` recebe `{ corPrincipal, corSecundaria, tema, cantos }` e devolve as variáveis `--accent`, `--on-accent`, `--accent-ink`, `--accent-soft`, `--secondary` e `--notice-class`, mais `tema` e `cantos`. As regras são as mesmas do protótipo:
  - `--on-accent` é preto ou branco, o que der mais contraste;
  - `--accent-ink` mistura a cor principal com branco (tema escuro) ou preto (tema claro) até chegar a 4,5:1 sobre a superfície;
  - `--accent-soft` é a cor principal a 14% (tema escuro) ou 10% (tema claro) sobre o fundo.
- Testes garantem contraste ≥ 4,5:1 para `--accent-ink` e para o texto em `--on-accent`, com cores aleatórias e com as três academias de exemplo.

### Aplicação no app

- O root layout `app/[academia]/layout.tsx` (Server Component) busca a academia, chama `calcularMarca` e escreve:

```tsx
<html lang="pt-BR" data-theme={marca.tema} data-corners={marca.cantos} style={marca.variaveis}>
```

- Cores da plataforma **não mudam** por academia: `streak` (chama de treino feito), status (sucesso, atenção, erro), avatares e anilhas.
- **Fontes:** Barlow (400 a 700) e Barlow Condensed (500 a 800) pelo `next/font/google`, hospedadas junto com o app, expostas como `--font-body` e `--font-display`. A academia não troca fonte na v1.
- **Prévia ao vivo no painel Marca:** o formulário aplica `calcularMarca` só num contêiner de prévia (dois celulares). Salvar grava no serviço de academias (ADR 0011) e revalida o layout.
- O painel mostra o contraste calculado e impede salvar se o texto sobre a cor principal ficar abaixo de 4,5:1.

### Sincronizar com o Design System

- O artefato do Design System é a fonte da verdade visual. Quando mudar, copie o `tokens.json` para `frontend/packages/tokens/tokens.json` e rode `pnpm --filter @burpay/tokens gerar`.
- O mesmo arquivo alimenta o Tailwind (ADR 0007) e o Storybook (ADR 0009).

## Alternativas consideradas

- **Tema por classe CSS gerado em build para cada academia** — não escala: academia nova exigiria deploy.
- **Calcular a marca no navegador** — causa a tela piscando com a cor errada e repete a conta em cada aparelho.
- **Deixar o dono escolher todas as cores** — quebra o contraste e a identidade da plataforma (chama, status).

## Consequências

- Academia nova ou marca alterada aparece sem deploy.
- Componentes nunca usam cor fixa. Tudo passa por variável, e por isso trocar o tema claro/escuro é só trocar o atributo.
- `calcularMarca` vira código compartilhado entre painel, Storybook e servidor. Mudar a regra de contraste exige atualizar os testes.

## Como saber que está sendo seguida

- Lint proíbe hex, `rgb()` e `hsl()` em `className` e `style` fora de `@burpay/tokens` (ADR 0016).
- Testes de `marca.test.ts` no CI.
- Storybook tem seletor de academia e tema para revisão visual (ADR 0009).
