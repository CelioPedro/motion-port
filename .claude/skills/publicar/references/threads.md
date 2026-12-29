# Threads

Pesquisado em 29/12/2026. A rede muda: refazer a pesquisa se fizer mais de três meses.

## Conta
O Threads fica no `@pc.contra`, que no Instagram é a conta reserva e aponta na bio para a principal, `@pc.contract` (sem Threads). O navegador pode estar logado em qualquer uma: conferir o nome no perfil antes de publicar.

## O que se sabe
**Dito pela Meta**
- Só um tópico por post; se houver vários, vale o primeiro. ([documentação](https://developers.facebook.com/docs/threads/posts/))
- O feed "Para você" tenta prever curtida, resposta, visita ao perfil e seguir, e dá peso a assunto atual.
- Adam Mosseri: a soma das respostas que você escreve vale quase tanto quanto a soma dos seus posts. Recomenda responder bem mais do que postar.
- A Meta afirma não punir link.

**Dados, não regra**
- Posts em que o autor respondeu aos comentários tiveram cerca de 42% mais engajamento que o normal da própria conta. É correlação. ([Buffer, 128 mil posts](https://buffer.com/resources/threads-comments-engagement/))
- Post com link aparece com o menor engajamento em comparações de terceiros.
- Texto, imagem ou vídeo: os estudos se contradizem. Testar na conta dele.

**Limites segundo terceiros:** 500 caracteres por post, vídeo de até 5 minutos, carrossel de até 20 imagens.

## Como usar
- **Uma ideia por post.** A primeira linha precisa funcionar sozinha.
- **Terminar abrindo conversa**, com pergunta que um dono de negócio responde sem esforço. Pedir "comenta EU QUERO" é isca de engajamento e perde alcance.
- **Link fora do post.** O site fica na bio; se precisar, vai na primeira resposta.
- **Um tópico**, o assunto de quem lê (ex.: Pequenas empresas), não o da ferramenta. Usar um que a busca do Threads mostre com movimento.
- **Misturar:** a maioria só texto, e vídeo quando a imagem prova o que o texto diz.
- **Responder todo comentário** com algo útil e específico. É aí que a conversa vira WhatsApp. Só chamar para o WhatsApp quando a pessoa demonstrar interesse.
- Não subir vários posts em sequência: espaçar, para cada um ter tempo de receber resposta.

## Postar pelo navegador
1. Abrir "Novo post" e **clicar no campo de texto antes de digitar**. Preencher o texto primeiro e o tópico depois: escolher o tópico na lista muda a posição dos campos, e o texto já caiu dentro do tópico por isso.
2. Anexar a mídia pelo campo de arquivo (até 10 MB). Vídeo maior: gerar uma cópia temporária com ffmpeg em duas passagens (25 s a 2800k deram 9 MB, com texto pequeno legível) e apagar depois.
3. Para programar: menu "..." > Programar. Conferir mês, dia e hora na faixa do topo antes de confirmar.
4. Depois de escolher o tópico, o primeiro clique em "Postar" só fecha o campo e o botão muda de lugar. Tirar uma captura e clicar de novo onde ele ficou.
5. **Não sair nem recarregar a página enquanto aparecer "Postando..."**: o envio é cortado. Vídeo leva cerca de 30 segundos.
6. Se houver dúvida se subiu, olhar o perfil e os Rascunhos antes de repetir, para não duplicar.
7. Tópico com ícone azul é uma comunidade; os outros são tópicos comuns. Preferir o que tem público em português.

## Medir
Depois de alguns dias, anotar em cada post visualizações, respostas e visitas ao perfil. Comparar por tipo (texto, vídeo, pergunta, opinião) e repetir o que gerou **resposta de dono de negócio**; curtida de outro designer não é o objetivo. Com menos de uns dez posts, não tirar conclusão.

## Formato do arquivo de lote
```
## 1 · Nome curto
- tópico: Pequenas empresas
- mídia: publicados/<pasta>/<arquivo>   (ou: nenhuma)
- situação: rascunho | aprovado | publicado em <data>, <link>

~~~
texto exato do post
~~~
```
