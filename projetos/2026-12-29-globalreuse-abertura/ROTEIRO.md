# Global Reuse · carrossel de abertura (publicação 1)

**Situação:** fechado em 29/12/2026, em `publicados/2026-12-29-globalreuse-abertura/`.

Seis telas de 1080×1440 cortadas de uma faixa só. É o ciclo 3D do site desenrolado: a esteira passa pelas seis telas sem quebra.

| Tela | Texto | Cena |
|---|---|---|
| 1 | Seu serviço é bom. Seu site explica? | estoque e máquinas paradas |
| 2 | O cliente chega com dúvida e sai sem perguntar. | inspeção |
| 3 | Na Global Reuse, cada dúvida tem o seu lugar. | triagem, com um material em cada caixa |
| 4 | O cliente vê cada etapa do serviço no celular. | tela real do ciclo |
| 5 | E pede a avaliação ali mesmo. | formulário real, com dados de demonstração |
| 6 | Quer um site que explique o seu serviço? | linha de remanufatura, produto pronto |

A tela 1 não usa o caminhão porque ele já é a capa do vídeo principal, na mesma linha da grade.

## Refazer
`npm run dev` na raiz; projeto em 5181 só para `bun capturar.ts`. Depois `bun desenrolar.ts` (faixa 3D) e `bun exportar.ts` (telas). O 3D vem de `../2026-12-29-globalreuse-ciclo/mundo.js`, função `coluna`.
