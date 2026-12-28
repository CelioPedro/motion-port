# TIU 26 · carrossel de abertura (publicação 1)

**Situação:** aprovado e fechado em 28/12/2026. Telas finais em `publicados/2026-12-28-tiu26-abertura/`.

- **Posição na grade:** esquerda, postada por último. Imagem, para diferenciar dos dois vídeos da linha.
- **Formato:** seis telas de 1080×1440 cortadas de uma faixa única de 6480 px.
- **Ideia:** o cliente que passa direto. Quem desliza o dedo anda junto com ele.
- **Chão:** a fita laranja do site, contínua por todas as emendas. O gato atravessa a primeira emenda e puxa para a tela 2.
- **Traço:** muda a cada parte, como no site. Colorido, lápis quando a loja perde o cliente, contorno, recorte de papel e colorido de novo no convite.

| Tela | Texto | Mostra |
|---|---|---|
| 1 | Quanto cliente passa direto pelo seu pet shop? | casal e gato |
| 2 | Ele procura no celular, não acha o horário e segue andando. | casal a lápis |
| 3 | No TIU 26, ele vê tudo o que a loja tem. | produtos do site |
| 4 | Acha um horário livre e já marca. | app, escolha do horário |
| 5 | De manhã, a equipe já sabe quem vem. | agenda da equipe |
| 6 | Quer que ele pare no seu? Me chama no WhatsApp pelo meu site. | ela faz o gesto de "me liga" |

## Material
- Personagens: vídeo de abertura do site, um quadro por estilo (`personagens.py`). Só recortados, sem redesenho.
- Produtos: `../2026-12-28-tiu26-pagina/telas`. App e agenda: telas reais de `../2026-12-28-tiu26-agendamento/telas`.
- A tela 6 avisa que é projeto conceito com dados de demonstração.

## Refazer
`npm run dev` na raiz (5190) e `bun exportar.ts` → `render/tela-1..6.png` e `render/lado-a-lado.jpg`.
