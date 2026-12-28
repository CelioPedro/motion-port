# Hipócrates · página completa (publicação 2)

**Situação:** aprovado e fechado em 28/12/2026. Versão final em `publicados/2026-12-28-hipocrates-pagina/`.

## A linha da grade (por produto)
1 (esquerda, postada por último): abertura · 2 (meio): página completa · 3 (direita, postada primeiro): vídeo.

## Montagem
- Peças recortadas do site publicado (`capturar.ts`), sem redesenho. `pagina.js` só posiciona e amplia.
- No site, texto, especialidades e diretoria trocam no mesmo lugar ao lado do busto. Aqui ficam em sequência, com um busto só.
- A lista da equipe aparece inteira (no site ela rola). O chat, que no site abre por cima, foi colocado ao lado dela.
- Título capturado em 1920 px, onde o texto pequeno não encosta no acento de "SAÚDE".
- Fora: números de demonstração do site (porcentagens, nota, CRM).

## Animação (13,2 s, `filme.js`; imagem parada em `pagina.html`)
Perto do busto → a fita atravessa e o título se monta → as seções encaixam de cima para baixo enquanto a câmera recua → página inteira parada, igual à imagem.

## Som
Só efeitos de construção, sem nenhuma nota, música ou batida (`som.ts`). A versão com acordes foi recusada em 28/12/2026.
- **Teclas:** uma tecla gravada para cada letra dos dois títulos, com cursor de texto na imagem.
- **Arraste:** os painéis vêm de fora; a força do som segue a velocidade. Fica bem atrás das teclas, abaixo de 1 kHz, para não virar chiado (`ARRASTE`).
- **Encaixe:** um clique no instante em que cada peça para.
- Imagem e som leem os mesmos instantes em `tempo.js`. A posição de cada letra vem de `medir-letras.ts`.

Trocar só o som: `bun som.ts` e depois `ffmpeg -i render/previa-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=3.5dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/pagina-completa.mp4`
