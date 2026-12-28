# Portfólio · página completa (publicação 2)

**Situação:** aprovado e fechado em 28/12/2026, em `publicados/2026-12-28-portfolio-pagina/`.

- **Grade:** meio da linha do portfólio, que é a primeira a ser publicada.
- **Fundo:** o lado claro do próprio site (`#ededed` com a grade fina), para a página escura não sumir e para diferenciar da linha do Hipócrates.
- **Moldura:** a de seleção do site, com a medida real da página publicada (1440 × 16652 em uma tela de 1440 × 900).

## Montagem
- Peças recortadas de https://celiopedro.is-a.dev (`capturar.ts`), sem redesenho; `pagina.js` só posiciona e muda o tamanho. Folha de 1440 × 4215.
- Abertura → virada para o claro (Designer UI/UX) → projetos subindo por cima, como no site.
- No site cada projeto ocupa uma tela; aqui os seis ficam juntos, com a imagem e o nome.
- Sobre e serviços dividem a mesma faixa: retrato, frase e os quatro serviços. O título de cada uma ficou de fora.
- O anel de ferramentas gira; foi escolhido um instante em que "EU SOU" fica legível.

## Refazer
`npm run dev` na raiz (5190) e `bun foto.ts quadro previa/publicacao-2.png 2`.

## Animação (tempos em `tempo.js`)
| Tempo | O que acontece |
|---|---|
| 0–1,5 s | Abertura com o anel girando; um círculo nasce na borda do rosto e abre o lado claro |
| 1,0–2,5 s | A folha dos projetos sobe por cima do claro |
| 2,3–4,2 s | "PROJETOS" letra por letra; as seis imagens abrem do centro, com as telas rolando |
| 4,9–6,4 s | O manifesto acende palavra por palavra |
| 5,4–7,8 s | Retrato, frase, serviços e "VAMOS CRIAR ALGO" |
| 8,2–10,4 s | A câmera recua, a página aparece inteira e a moldura fecha contando até 16652 |
| 10,4–12,1 s | Página parada; o anel continua girando |

- `gravar.ts`: anel do site no ar, quadro a quadro. Telas dos projetos: os vídeos do próprio site, que rolam e voltam para terminar no começo de cada um.
- `medir-letras.ts`: posição das letras e palavras. `render.ts`: `bun render.ts completa portfolio-pagina-sem-som.mp4`.

## Som
Só construção, sem nota, música ou batida (`som.ts`), com a paleta aprovada no Hipócrates: uma tecla por letra nos títulos, clique em cada projeto e serviço, arraste quando a folha sobe e a página recua, clique mais cheio quando a moldura fecha.
Depois de `bun som.ts`: `ffmpeg -i render/portfolio-pagina-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=8.5dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/portfolio-pagina.mp4`
