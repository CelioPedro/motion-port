# O clique · vídeo de alcance e anúncio

**Situação:** aprovado e fechado em 29/12/2026, em `publicados/2026-12-29-clique/`.

**Quem vê:** dono de negócio no celular, passando o dedo.
**Cena:** o dia inteiro com o site no ar e ninguém chamando.
**Ideia:** fazer a pessoa esperar um clique antes de contar que é isso que o cliente dela faz esperar.
**Formato:** 1080×1920, 30 fps, 39,6 s. Fora da grade de três posts por projeto.

A estrutura (tensão sem texto, revelação, projetos, desfecho no fim) foi estudada em um Reel da AZA Digital. Objeto, cenas, textos e virada são próprios.

| Tempo | Imagem | Texto na tela | Som |
|---|---|---|---|
| 0–7 s | O botão sozinho, de lado, com o nome sendo digitado. A câmera desce, a seta entra inteira e, a partir de 2,7 s, o zoom fecha sem parar até a ponta e o botão tomarem a tela. | nenhum | digitação, atrito grave, travas pequenas |
| 7–10,5 s | Cursor parado a um fio do botão. | Você ficou **7 segundos** esperando um clique. | tecla leve em cada palavra |
| 10,4–14,3 s | A luz acende e a câmera sobe: o botão está na tela de um celular. É o "Solicitar avaliação" do Global Reuse. | Quem tem um site espera **o dia inteiro**. | interruptor, arraste da câmera |
| 14,3–23 s | A página sobe com calma até o ciclo, passa pelas etapas e desce até o formulário. O cursor volta e clica de leve, em 22,55 s. | A máquina parada vira **pedido de avaliação**. | arraste, uma trava por etapa e um clique leve |
| 23–28,3 s | O celular gira e volta com o Hipócrates: dor, resposta, horário. | A dúvida vira **consulta marcada**. | mensagem, trava no horário |
| 28,3–30,9 s | Gira de volta e a câmera mergulha até o botão. A luz apaga. | nenhum | arraste |
| 30,9–33,1 s | Quase um segundo parado. **O clique**, em 31,8 s: o botão afunda e o verde se espalha. | nenhum | silêncio e o único som forte do filme |
| 33,1–35,1 s | O cursor sobe e chega uma mensagem. | Oi! Vi o seu site e quero um orçamento. | duas bolhas curtas |
| 35,1–39,6 s | O botão vira o convite; o cursor volta e para quase encostando, como no começo. | E no seu site, **quem clica?** Me chama no WhatsApp pelo meu site. | tecla por linha |

## Regras desta peça
- "7 segundos" entra em 7,0 s exatos; se o corte mudar, o número muda junto.
- O cursor não clica no botão grande antes de 31,8 s. O clique do Global Reuse é leve e curto, a pedido do Célio.
- O clique do fim é o mais forte do vídeo, e nenhum outro som se parece com ele.
- Sem TIU 26, porque pode virar anúncio.
- A mensagem que chega é encenação. A legenda avisa que os projetos são protótipos.

## Narração
Vindemiatrix (Gemini 3.8 Flash TTS, AI Studio), tomada 3: animada, com o mesmo tom do começo ao fim, a pedido do Célio. As tomadas 1 (calma) e 2 (animada, primeira frase aguda demais) estão em `render/voz/`. Texto e direção em `narracao.txt`. Montar com `sh voz.sh render/voz/narracao.wav render/clique-narrado.mp4`.

| Entra em | Frase | Termina |
|---|---|---|
| 7,0 s | Você ficou sete segundos esperando um clique. | 9,8 s |
| 11,6 s | Quem tem um site... espera o dia inteiro. | 13,8 s |
| 18,4 s | Aqui, a máquina parada vira pedido de avaliação! | 21,6 s |
| 23,8 s | Aqui, a dúvida vira consulta marcada, na mesma conversa! | 28,1 s |
| 35,7 s | E no seu site... quem clica? | 37,4 s |

O convite do WhatsApp fica só na tela, sem voz, a pedido do Célio. Os textos entram quando a voz os diz (`tempo.js`). O cursor clica de leve no Global Reuse aos 22,55 s; o clique forte é aos 31,8 s, um estalo só, depois de quase um segundo de silêncio. Duração: 39,6 s.

## Legenda
Você esperou 7 segundos por um clique. Quem tem um site espera o dia inteiro.

Quase sempre o cliente chegou a abrir a página. Ele só não achou o que procurava, ou não encontrou onde chamar.

Faz um teste hoje: abre o seu site no celular e conta quantos toques até alguém conseguir falar com você.

Desenvolvo sistemas web e nativos, com foco na experiência e na interface do usuário. Os projetos do vídeo são protótipos meus.

Quer que eu olhe o seu? Me chama no WhatsApp pelo site: celiopedro.is-a.dev

Modelo 3D: "Apple iPhone 15 Pro Black", de polyman Studio, no Sketchfab (CC BY 4.0, tela alterada).

## Refazer
`bun capturar.ts` (e `bun capturar.ts 10`, só o botão, para o close) com o Global Reuse em 5181; `npm run dev` na raiz; `bun folha.ts` e `bun render.ts previa`. `bun capturar-projetos.ts gr` (ou em três partes: `gr 0 33`, `gr 33 65`, `gr 65 97`) e `hip`, `bun som.ts`, `bun render.ts completa`. A consulta usa dor de cabeça porque o protótipo sempre indica neurologista.
A foto do galpão, abaixo do formulário, é provisória no site e fica coberta de preto na tela do aparelho.
