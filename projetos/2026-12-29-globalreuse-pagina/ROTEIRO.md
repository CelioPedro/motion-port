# Global Reuse · página completa (publicação 2)

**Situação:** fechado em 29/12/2026, em `publicados/2026-12-29-globalreuse-pagina/`.

- Folha de 1440 × 4860, só com peças recortadas do site: abertura, frase, ciclo 3D, selos, materiais, formulário e rodapé.
- Ficam de fora: números, depoimentos, cases, setores e "Como funciona" (fotos provisórias e marcas de terceiros), e o telefone do rodapé.
- **Construção:** a página nasce no meio, no ciclo 3D, e cresce primeiro para cima e depois para baixo.
- Fundo no verde da marca, com as três setas do logo girando devagar.

| Tempo | O que acontece |
|---|---|
| 0–2,4 s | só as setas no escuro; a luz acende e a câmera recua até o ciclo caber na página |
| 2,1–5 s | a frase sobe e troca a palavra verde; as duas metades da abertura batem no meio |
| 5,3–8,4 s | selos, faixas cruzadas e materiais, com um clique por troca |
| 7,9–10 s | formulário e rodapé, com o nome letra por letra |
| 10,1–13 s | a câmera abre na página inteira |

Som: só construção (`som.ts`), sem música.

## Refazer
Projeto servido em 5181 e `bun capturar.ts topo|materiais|fim`. Depois `npm run dev` na raiz, `bun som.ts` e `bun render.ts completa`. O 3D vem de `../2026-12-29-globalreuse-ciclo` (`mundo.js` e `telas/ciclo`).
