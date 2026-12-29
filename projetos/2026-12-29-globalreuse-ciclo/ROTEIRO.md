# Global Reuse · "Seu cliente entende o que a sua empresa faz?"

**Situação:** aprovado e fechado em 29/12/2026, em `publicados/2026-12-29-globalreuse-ciclo/`.

- **Posição na grade:** direita, postada primeiro (publicação 3 da linha).
- **Para quem:** dono de empresa com serviço difícil de explicar (indústria, logística, técnica, B2B).
- **Dor:** a empresa fala em siglas e jargão, e o cliente não entende o que ela faz.
- **Ideia:** as palavras do próprio site entopem a tela. O mundo 3D do projeto explica o mesmo serviço com uma palavra por etapa. No fim, a câmera recua e aquilo era o site.
- **Formato:** 1080×1920, 30 fps, 27,4 s.

| Tempo | Na tela | Texto | Som |
|---|---|---|---|
| 0–2,9 | a pergunta é coberta por nove faixas de jargão | Seu cliente entende o que a sua empresa faz? | arraste e trava, cada vez mais grave |
| 2,9–4,3 | as faixas são puxadas; sobram as setas do ciclo, que são o "O" da marca | E se ele visse? | puxões |
| 4,3–6,9 | a luz acende, a câmera desce e mergulha | | chave, peso, arraste |
| 6,9–16 | as oito estações; a palavra anda junto com a esteira | Busca. Separa. Testa. Revende. Desmonta. Derrete. Vira matéria-prima. Vira produto novo. | esteira anda e trava |
| 16–18,5 | o ciclo inteiro | Oito etapas. Nenhuma sigla. | arraste longo |
| 18,5–20,2 | o mundo encolhe para dentro do celular | É um site. | encaixe |
| 20,2–24,9 | formulário preenchido e enviado | Quem entende, pede. | teclas, toques, envio |
| 24,9–27,4 | setas girando, como no começo | O seu serviço também dá para mostrar. Me chama no WhatsApp. | encaixe |

## Material
- 3D ao vivo: `mundo.js` é cópia do `cycle3d.js` do projeto, com a câmera liberada. Modelos e texturas em `telas/ciclo`.
- Telas do celular: `capturar.ts`, com o formulário preenchido de verdade (dados de exemplo).
- Ficam de fora: números, depoimentos, cases e a parte "Como funciona", que ainda usa caixas com marcas de terceiros.
- Na legenda, creditar o modelo do iPhone (`templates/modelos/CREDITOS.md`).

## Refazer
`npm run dev` na raiz, `bun som.ts`, depois `bun render.ts previa` ou `bun render.ts completa`.

# Resto da linha (proposta)
- **Meio, página completa:** a página se monta em volta do ciclo 3D, com a esteira trazendo cada seção. Só partes do projeto, sem as fotos com marcas de terceiros.
- **Esquerda, carrossel:** "Seu serviço é bom. Seu site explica?" Uma esteira contínua atravessa as seis telas; a máquina parada entra na primeira e sai como produto novo na última.
