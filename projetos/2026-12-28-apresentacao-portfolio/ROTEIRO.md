# Apresentação do portfólio · alguém acessa e explora

- **Ideia:** a visita de uma pessoa ao portfólio, com a câmera acompanhando. O site roda dentro dos aparelhos e as peças dele saltam da tela.
- **Peças do site usadas como motion:** intro, anel de ferramentas, círculo que vira o lado claro, glitch, moldura de seleção, tipografia que inverte, silhueta e botão.
- **Projetos:** só Hipócrates (MVP) e Global Reuse (protótipo).
- **Fundo:** escuro do começo ao fim, com um único momento claro, que nasce da própria intro.
- **Formato:** 1080×1920, 30 fps, 25 s

| Tempo | O que a pessoa faz | O que o motion faz |
|---|---|---|
| 0,0–1,6 | Digita celiopedro e o navegador completa o endereço | ACESSA AÍ; câmera colada na barra de endereço |
| 1,6–3,3 | A intro começa: OLÁ | a câmera recua e revela o notebook |
| 3,3–5,7 | Vê a intro | no glitch, o anel salta da tela; DESENVOLVEDOR WEB E MOBILE |
| 5,7–7,2 | Vê a virada | o círculo da intro passa da tela e clareia o filme; DESIGNER UI/UX |
| 7,2–10 | Passa o cursor no nome | a câmera entra na tela; glitch com a foto |
| 10–12,1 | Vai para o celular | a moldura de seleção puxa o canto e o notebook vira celular |
| 12,1–14,2 | Desce até os projetos | PROJETOS |
| 14,2–17 | Toca em Hipócrates | abre a partir do toque; o notebook chega com a versão de computador |
| 17–19,6 | Desliza para o lado | GLOBAL REUSE nas duas telas |
| 19,6–25 | Toca em Chamar no WhatsApp | o botão sai do celular; VAMOS CRIAR ALGO com a silhueta |

## Refazer
`npm run dev` no `projeto-site` (5173) e aqui (5190); `bun gravar.ts`, depois `bun folha.ts` e `bun render.ts completa <saida.mp4>`.
As telas dos projetos são cópias de `projeto-site/.reanimate/studio` (hipocrates 100–215, globalreuse 500–605) em `telas/landing/{hip,gr}-{mac,fone}`.

## Som
Sem música de fundo. `som.ts` monta tudo a partir de sons CC0 de `templates/sons` (ver ORIGEM.md) e alguns sons gerados por código.
- **Efeito do busto** (subida, golpe grave e glitch): só em 3,3 s e 21,7 s. Não repetir em outros pontos.
- **Computador para celular:** o tom segue a largura da moldura.
- **Outras transições:** som próprio e mais baixo (`SUAVE`).
- **Digitação e OLÁ:** teclado gravado, uma tecla por letra.
- Os tempos do roteiro são encaixados no vídeo por `tempo.js`.

Trocar só o som, sem renderizar de novo: `bun som.ts` e depois `ffmpeg -i <video.mp4> -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=2.5dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart <saida.mp4>`. O `render.ts` normaliza o volume e desfaz essa mixagem; use este comando no final.
