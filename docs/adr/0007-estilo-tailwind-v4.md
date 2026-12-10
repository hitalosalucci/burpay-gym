# 0007. Estilo com Tailwind CSS v4 ligado aos tokens

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

As cores e os cantos mudam por academia em tempo de execução (ADR 0006). O estilo precisa usar esses tokens de forma direta, sem que alguém escape para uma cor solta, e precisa ser rápido de escrever.

## Decisão

- **Tailwind CSS v4**, configurado só por CSS, sem `tailwind.config.js`.
- Arquivo global `frontend/apps/web/src/styles/global.css`:

```css
@import "tailwindcss";
@import "@burpay/tokens/tokens.css";

@theme {
  --color-*: initial;   /* remove a paleta padrão: só existem as cores do Design System */
}

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-raised: var(--surface-raised);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-text: var(--text);
  --color-text-muted: var(--text-muted);
  --color-text-disabled: var(--text-disabled);
  --color-accent: var(--accent);
  --color-on-accent: var(--on-accent);
  --color-accent-ink: var(--accent-ink);
  --color-accent-soft: var(--accent-soft);
  --color-secondary: var(--secondary);
  --color-streak: var(--streak);
  --color-streak-soft: var(--streak-soft);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-info: var(--info);

  --radius-card: var(--r-card);
  --radius-ctl: var(--r-ctl);
  --radius-day: var(--r-day);

  --font-body: var(--font-body);
  --font-display: var(--font-display);
}
```

- Resultado: classes como `bg-surface`, `text-accent-ink`, `border-border`, `rounded-card` e `font-display`, que acompanham a academia e o tema sem recompilar.
- **Tema claro e escuro** vêm do atributo `data-theme` no `<html>`, não da variante `dark:` do Tailwind. Se algum componente precisar de exceção por tema, use a variante própria `@custom-variant tema-claro ([data-theme="claro"] &);`, com moderação.
- **Variantes de componente** com `class-variance-authority` (`cva`). Junção de classes com `cn()` = `clsx` + `tailwind-merge`, em `@burpay/ui/cn`.
- **Espaçamento:** a grade de 4px do Design System coincide com a escala padrão do Tailwind (`p-4` = 16px).
- **Pontos de quebra:** os padrões do Tailwind. O shell de gestão muda de abas no rodapé para barra lateral a partir de `lg` (1024px).
- Classes ordenadas automaticamente pelo `prettier-plugin-tailwindcss` (ADR 0016).

## Alternativas consideradas

- **CSS Modules + variáveis** — zero dependência, mas mais arquivos e mais fácil escapar do sistema.
- **Panda CSS** — tokens tipados, mas menos gente conhece e o ganho sobre o Tailwind v4 é pequeno aqui.

## Consequências

- Uma cor que não existe no Design System simplesmente não tem classe. Para criar uma, é preciso adicioná-la ao `tokens.json`.
- Quem vem do Tailwind v3 precisa se acostumar com a configuração em CSS.

## Como saber que está sendo seguida

- Nenhum `tailwind.config.*` no repositório.
- Lint de cores fixas (ADR 0016).
- Revisão visual no Storybook com as três academias de exemplo.
