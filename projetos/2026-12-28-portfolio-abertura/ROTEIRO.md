# Portfólio · abertura (publicação 1)

**Situação:** aprovado e fechado em 28/12/2026, em `publicados/2026-12-28-portfolio-abertura/`.

- **Ideia:** a silhueta do site finalmente mostra quem está ali. A moldura de seleção, a ferramenta de quem desenha tela, encontra o olhar e se abre até a foto inteira.
- **Formato:** 1080×1920, 30 fps, 12,4 s. O último quadro é a capa.
- **Diferença para os vizinhos na grade:** sem aparelho, sem anel de ferramentas e sem o efeito de falha (os três estão no vídeo de apresentação). A foto é a única cor da linha.
- **Fundo:** começa escuro, clareia uma vez no OLÁ e volta ao escuro pelo ponto final, que cresce até cobrir a tela.

| Tempo | O que se vê | Passagem |
|---|---|---|
| 0–0,75 s | Guias e uma caixa de texto com o cursor piscando | o cursor se alarga até clarear a tela |
| 1,2–2,1 s | OLÁ. letra por letra | o ponto final cresce e vira a cena seguinte |
| 2,8–4,3 s | EU SOU CÉLIO PEDRO, invertendo sobre a silhueta | as linhas saem por cima da máscara |
| 4,5–6,4 s | CRIO SITES, SISTEMAS E APPS. | idem |
| 6,7–9,0 s | COM DESIGN NOS DETALHES. A moldura nasce nas mãos e sobe até o olhar | a moldura abre |
| 9,0–9,6 s | A moldura cresce, com a medida contando, até passar da tela | |
| 9,8–12,4 s | Foto inteira, nome, o que faz e o endereço | parado: é a capa |

Tempos exatos em `tempo.js`. Render: `bun render.ts completa abertura-sem-som.mp4`.

## Material
- Foto e silhueta: `public/stage` do site (cópias em `telas/`), sem retoque. O encaixe é o do próprio site. Só o fundo liso foi continuado acima e abaixo da foto.
- Frases: as do site ("Eu sou Célio Pedro", "Crio sites e sistemas com design nos detalhes"), com "apps", que o site lista como serviço.
- A dor do cliente entra na legenda; a imagem é só apresentação.

`quadros.html` monta a folha; `bun foto.ts previa` fotografa (servidor em 5190). `gravar.ts` grava a intro do site na vertical, só para estudo.

## Som
Sem nota, música ou batida (`som.ts`), com a paleta aprovada: um enter abre a tela clara, uma tecla por letra, a moldura clica ao nascer, arrasta e encaixa no olhar, e o clique mais cheio vem quando a foto toma a tela. Os arrastes ficam atrás das teclas.
Depois de `bun som.ts`: `ffmpeg -i render/abertura-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=6.5dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/abertura.mp4`
