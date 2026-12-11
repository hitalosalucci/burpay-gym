// ESLint 9, configuração plana (ADR 0016). Regras do projeto no fim do arquivo, com o ADR de origem.
import js from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';

const WEB = 'frontend/apps/web';
const doWeb = (configs) =>
  configs.map((c) => ({
    ...c,
    files: c.files?.map((f) => `${WEB}/${f.replace(/^\*\*\//, '**/')}`) ?? [
      `${WEB}/**/*.{ts,tsx,js,mjs}`,
    ],
  }));

const COR_FIXA = '#[0-9a-fA-F]{3,8}\\b|\\brgba?\\(|\\bhsla?\\(';
const MSG_COR =
  'Sem cor fixa: use as classes ligadas aos tokens (bg-surface, text-accent-ink…). ADR 0006/0007.';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      '**/storybook-static/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/coverage/**',
      '**/next-env.d.ts',
      '**/public/sw.js',
      'docs/**',
    ],
  },

  { settings: { next: { rootDir: WEB } } },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...doWeb(nextVitals),
  ...doWeb(nextTs),
  {
    files: [`${WEB}/**/*.{ts,tsx}`],
    settings: { next: { rootDir: WEB } },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  {
    files: ['frontend/packages/ui/**/*.tsx'],
    plugins: { 'jsx-a11y': jsxA11y },
    rules: jsxA11y.flatConfigs.recommended.rules,
  },

  // Regras com tipos nos pacotes (ADR 0016).
  {
    files: ['shared/**/*.ts', 'frontend/packages/**/*.{ts,tsx}'],
    ignores: ['**/*.config.ts', '**/vitest.setup.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },

  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
    },
  },

  // Fronteiras entre pacotes (ADR 0002).
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: ['**/tsconfig.json'],
          noWarnOnMultipleProjects: true,
        },
      },
      'boundaries/include': ['frontend/**/*', 'shared/**/*', 'backend/**/*'],
      'boundaries/elements': [
        { type: 'web', pattern: 'frontend/apps/*' },
        { type: 'pacote', pattern: 'frontend/packages/*' },
        { type: 'shared', pattern: 'shared/*' },
        { type: 'backend', pattern: 'backend/*' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            {
              from: { element: { type: 'web' } },
              disallow: { to: { element: { type: 'backend' } } },
              message: 'O app não importa o backend (ADR 0002).',
            },
            {
              from: { element: { type: 'pacote' } },
              disallow: { to: { element: { types: ['web', 'backend'] } } },
              message: 'Pacotes do frontend não importam apps nem o backend (ADR 0002).',
            },
            {
              from: { element: { type: 'shared' } },
              disallow: { to: { element: { types: ['web', 'pacote', 'backend'] } } },
              message: 'shared só importa bibliotecas externas (ADR 0002).',
            },
            {
              from: { element: { type: 'backend' } },
              disallow: { to: { element: { types: ['web', 'pacote'] } } },
              message: 'O backend só importa shared (ADR 0002).',
            },
          ],
        },
      ],
    },
  },

  // Regras do projeto (ADR 0016). Valem no app e nos pacotes de UI.
  {
    files: [`${WEB}/src/**/*.{ts,tsx}`, 'frontend/packages/ui/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXAttribute[name.name=/^(className|style)$/] Literal[value=/${COR_FIXA}/]`,
          message: MSG_COR,
        },
        {
          selector: `JSXAttribute[name.name=/^(className|style)$/] TemplateElement[value.raw=/${COR_FIXA}/]`,
          message: MSG_COR,
        },
        {
          selector: `CallExpression[callee.name=/^(cn|cva)$/] Literal[value=/${COR_FIXA}/]`,
          message: MSG_COR,
        },
        {
          selector: 'CallExpression[callee.name="fetch"]',
          message: 'fetch só em src/data/http/ (ADR 0011).',
        },
        {
          selector:
            'BinaryExpression[operator=/^[!=]==?$/] > MemberExpression[property.name=/^perfil(Ativo)?$/]',
          message: "Não compare o perfil: use pode(sessao, 'recurso:acao') (ADR 0014).",
        },
        {
          selector: 'NewExpression[callee.name="Date"][arguments.length=0]',
          message: 'Use agora() de src/data/relogio, nunca new Date() (ADR 0018).',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@tanstack/react-query',
              importNames: ['useQuery', 'useMutation', 'useInfiniteQuery', 'useSuspenseQuery'],
              message:
                'useQuery/useMutation só em src/data/<recurso>/<recurso>.hooks.ts (ADR 0013).',
            },
            {
              name: 'motion/react',
              message: 'motion/react só nos arquivos *.movimento.tsx permitidos (ADR 0010).',
            },
          ],
          patterns: [
            {
              group: ['@base-ui/react', '@base-ui/react/*'],
              message: 'Base UI só dentro de @burpay/ui (ADR 0008).',
            },
            {
              group: ['@burpay/mocks', '@burpay/mocks/*'],
              message: '@burpay/mocks só em *.mock.ts, histórias e testes (ADR 0011).',
            },
          ],
        },
      ],
    },
  },
  // Exceções às regras do projeto.
  {
    files: ['frontend/packages/ui/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'motion/react',
              message: 'motion/react só nos arquivos *.movimento.tsx (ADR 0010).',
            },
          ],
          patterns: [
            {
              group: ['@burpay/mocks', '@burpay/mocks/*'],
              message: '@burpay/mocks só em histórias e testes (ADR 0011).',
            },
          ],
        },
      ],
    },
  },
  {
    files: [`${WEB}/src/data/**/*.hooks.ts`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@base-ui/react', '@base-ui/react/*', '@burpay/mocks', '@burpay/mocks/*'] },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.mock.ts', '**/*.stories.tsx', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@base-ui/react', '@base-ui/react/*'],
              message: 'Base UI só dentro de @burpay/ui (ADR 0008).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.movimento.tsx'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: [`${WEB}/src/data/http/**`],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['**/*.test.{ts,tsx}', '**/*.stories.tsx'],
    rules: {
      'no-restricted-syntax': 'off',
      // `render={<a href="…" />}` (Base UI) recebe o conteúdo do componente; o axe das histórias
      // confere o link de verdade.
      'jsx-a11y/anchor-has-content': 'off',
    },
  },
  // Links internos da academia sempre com <LinkAcademia> (ADR 0004).
  {
    files: [`${WEB}/src/app/\\[academia\\]/**/*.tsx`, `${WEB}/src/features/**/*.tsx`],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXOpeningElement:not([name.name="LinkAcademia"]) > JSXAttribute[name.name="href"] Literal[value=/^\\//]',
          message: 'Link interno de academia: use <LinkAcademia> ou rotaDaAcademia() (ADR 0004).',
        },
        {
          selector: `JSXAttribute[name.name=/^(className|style)$/] Literal[value=/${COR_FIXA}/]`,
          message: MSG_COR,
        },
        {
          selector: 'CallExpression[callee.name="fetch"]',
          message: 'fetch só em src/data/http/ (ADR 0011).',
        },
        {
          selector:
            'BinaryExpression[operator=/^[!=]==?$/] > MemberExpression[property.name=/^perfil(Ativo)?$/]',
          message: "Não compare o perfil: use pode(sessao, 'recurso:acao') (ADR 0014).",
        },
        {
          selector: 'NewExpression[callee.name="Date"][arguments.length=0]',
          message: 'Use agora() de src/data/relogio, nunca new Date() (ADR 0018).',
        },
      ],
    },
  },
);
