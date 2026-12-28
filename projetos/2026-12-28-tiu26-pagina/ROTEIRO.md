# TIU 26 · página completa (publicação 2)

Página inteira na vertical, sem rolagem e sem moldura de aparelho. Projeto conceito: petshop e clínica veterinária.

## Imagem final
- Folha de 1440 × 4960, só com peças recortadas do site publicado (`capturar.ts`): abertura, sobre, produtos, serviços, perguntas e rodapé.
- O site tem 13188 px de altura. Os vãos da rolagem saíram, títulos e fotos foram reposicionados, e o carrossel, os depoimentos de demonstração e a lista de perguntas ficaram de fora.
- Fundo no laranja da marca, com as alças do próprio rodapé ampliadas.

## Animação (proposta, aguarda aprovação da imagem)
1. O casal e os gatos entram andando, no traço que muda de estilo, e a folha aparece em volta deles.
2. A faixa laranja atravessa a página e abre o texto "A gente acredita…".
3. Os seis produtos chegam arrastados e encaixam.
4. A guia se desenha da borda até o fim e acende cada serviço por onde passa.
5. A guia chega ao gato, o rodapé sobe com o TIU 26 e a câmera abre na página inteira.

Som: só construção (cliques, telas arrastando, digitação), sem música.

## Animação feita (12,4 s, 372 quadros)
0–1,4 s o casal entra andando e o título sobe · 1,2–2,6 alças, fita e menu · 2,7–4,2 o texto acende palavra por palavra · 4,0–5,6 título digitado e produtos arrastados · 5,7–8,4 a guia se desenha e acende os serviços · 8,3–9,5 gato e rodapé · 9,6–11,4 a câmera abre na página inteira.
"Consulta veterinária" e o balão dela foram trazidos um pouco para dentro, porque no site encostam na borda.
Quadros do casal: vídeo de abertura do site, extraído em `telas/landing/casal` (fora do git), depois `python limpar-casal.py`.

## Som
Só construção, sem música (`som.ts`), com a paleta aprovada: tecla por letra nos dois títulos, teclas leves no texto que acende, clique em cada pílula, produto e serviço, arraste na fita, nos produtos, na guia, no rodapé e no recuo.
Depois de `bun som.ts`: `ffmpeg -i render/tiu26-pagina-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=8.5dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/tiu26-pagina.mp4`
