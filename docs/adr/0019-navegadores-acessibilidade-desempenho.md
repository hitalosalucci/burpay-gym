# 0019. Navegadores, acessibilidade, desempenho e idioma

- **Status:** Proposto
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** a revisar pelo time Burpay Gym

## Contexto

O aluno usa o celular, muitas vezes de entrada e com 4G no box. O dono usa celular e desktop. Notificações no iPhone exigem iOS 16.4 ou mais novo com o app instalado. Precisamos de uma linha clara do que é suportado e de metas mensuráveis.

## Decisão proposta

### Navegadores e aparelhos

| Plataforma | Suporte |
|---|---|
| iPhone e iPad | Safari no iOS/iPadOS **16.4+** (notificações, app instalado). Abaixo disso, funciona sem notificação. |
| Android | Chrome dos últimos 2 anos |
| Desktop | Chrome, Edge, Safari e Firefox nas 2 últimas versões |
| Largura mínima | 360px (celular); painel e admin a partir de 1024px, com versão de celular para o dono |

### Acessibilidade

- Meta: **WCAG 2.2 nível AA**.
- Contraste mínimo de 4,5:1 no texto (garantido para a cor da academia pelo ADR 0006).
- Área de toque mínima de 44 × 44 px.
- Tudo operável por teclado no desktop; foco visível.
- Estado nunca só por cor: ícone e rótulo juntos, como na tabela de estados da agenda do Design System.
- Textos alternativos nas fotos de quem vai; avatares com iniciais têm o nome como rótulo acessível.
- `prefers-reduced-motion` respeitado (ADR 0010).

### Desempenho

Metas medidas num celular Android intermediário em 4G:

| Métrica | Meta |
|---|---|
| LCP do início e da agenda | < 2,5 s |
| INP | < 200 ms |
| CLS | < 0,1 |
| JavaScript inicial da rota do aluno | < 180 KB comprimido |

- Imagens por `next/image`. Fotos de avatar pequenas (64px, WebP).
- Fontes com `next/font` (sem requisição externa).
- Bibliotecas pesadas (Motion, Bricks do Mercado Pago, gráficos do painel) carregadas só nas telas que usam.

### Idioma e textos

- Só **português do Brasil** na v1. Sem biblioteca de tradução.
- Textos escritos nos componentes, seguindo "Voz e conteúdo" e "Avisos e textos de apoio" do Design System:
  - frases curtas, falando com **você**;
  - botões dizem a ação;
  - avisos dizem o que acontece e o que fazer, sem explicar a regra inteira;
  - "marca" é palavra do painel do dono e do super-admin, nunca do aluno.
- Números, datas e moeda sempre pelos helpers de formato (ADR 0018).

## Consequências

- iPhones abaixo do iOS 16.4 ficam sem notificação. O app avisa na tela de preferências.
- As metas de desempenho viram checagem no CI quando houver hospedagem de prévia (ADR 0017). Até lá, medição manual com Lighthouse em build local.

## Pontos para revisar

- Confirmar se há público relevante com iPhone abaixo do iOS 16.4 nas academias piloto.
