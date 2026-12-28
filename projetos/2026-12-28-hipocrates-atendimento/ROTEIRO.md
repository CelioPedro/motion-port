# Hipócrates · "22:47"

**Situação:** aprovado e fechado em 2026-12-28, em `publicados/2026-12-28-hipocrates-atendimento/`.

- **Para quem:** dono de clínica ou consultório
- **Dor:** o paciente resolve procurar atendimento à noite, quando não há ninguém na recepção
- **Ideia:** primeira pessoa. O vídeo é a tela do celular do paciente: quem assiste é quem usa. O aparelho não aparece.
- **Fio condutor:** o relógio no alto da tela. 22:47 → 22:49 → 13:00 → 14:00. É ele que conta a história de ponta a ponta.
- **Câmera:** é o olhar do paciente. O chat fica inteiro na tela, sem cortar bordas; quem cresce, se solta e vira a cena seguinte são as peças da interface.
- **Caso:** dor no joelho ao descer escada, há duas semanas → Ortopedia → amanhã, 14:00
- **Formato:** 1080×1920, 30 fps, cerca de 32 s

## Cenas

| # | Tempo | Na tela | Texto grande | Som |
|---|---|---|---|---|
| 1 | 0,0–3,0 | Tela de bloqueio, escura. O relógio enorme marca 22:47 | A clínica já fechou. | quase silêncio, um toque grave |
| 2 | 3,0–5,0 | O relógio encolhe até o alto da tela, o chat sobe e a luz dele clareia tudo. "Olá! Como posso ajudar?" | O atendimento, não. | **Destaque 1:** a tela acende |
| 3 | 5,0–9,0 | O dedo segura o microfone. O botão cresce e vira uma onda de voz; as ondas se desmancham em palavras, que viram a mensagem enviada: "Meu joelho dói quando desço escada. Faz duas semanas." | (a própria mensagem) | segurar, voz virando notas, envio |
| 4 | 9,0–14,0 | O sistema pergunta, o paciente só toca. "Inchou ou travou?" → toca em "Inchou". "De 0 a 10, quanto dói?" → arrasta até 6; o número cresce com o dedo | (perguntas e respostas) | toques; o tom sobe com o arraste |
| 5 | 14,0–17,5 | As respostas saem dos balões e se encaixam numa ficha: joelho · 2 semanas · inchaço · dor 6. A ficha vira e mostra a especialidade | Ortopedia. | cada peça encaixa; a ficha vira |
| 6 | 17,5–21,0 | Os dias passam na horizontal e param em amanhã; os horários abrem embaixo; toque em 14:00 | Amanhã, 14:00. | deslize, parada, toque |
| 7 | 21,0–23,5 | O botão tocado se fecha num círculo e vira o sinal de confirmado. No alto, o relógio: 22:49 | Marcado em dois minutos. | duas notas de confirmação |
| 8 | 23,5–26,0 | **Destaque 2.** O relógio volta ao centro e corre de 22:49 até 13:00 do dia seguinte; a noite passa no fundo da tela. Chega o lembrete: "Sua consulta é às 14:00" | (relógio) | o tempo acelera e para; notificação |
| 9 | 26,0–28,5 | O ponto de vista vira: 14:00, agora na tela de quem atende. A mesma ficha da cena 5 já está aberta | O médico já sabe o que ele sente. | a nota da ficha volta |
| 10 | 28,5–32,0 | A ficha recua e fica o convite | Sua clínica aberta depois das 18h. · Chamar no WhatsApp | acorde calmo, clique no botão |

## O que já existe e o que é simulado

- **Do site:** o chat (balões, cabeçalho, campo, botões, cores e letras), o botão de microfone, a resposta que indica o especialista, os cartões de horário, a confirmação e o texto "agendamento direto no prontuário".
- **Simulado para o vídeo, com o mesmo desenho:** a voz virando texto, as perguntas com botões, a escala de dor, a ficha montada, a escolha do dia, o lembrete e a tela de quem atende.
- A interface é montada com o CSS do próprio projeto e animada ao vivo, não gravada, para a câmera chegar perto sem perder nitidez. É uma exceção à regra de só usar telas gravadas, pedida pelo Célio neste vídeo.

## Cuidados

- Rótulo "MVP · demonstração" nas cenas de conversa.
- O sistema indica a especialidade; não dá diagnóstico.
- Sem nome de médico, CRM, nota ou número de resultado.
- "Dois minutos" é o tempo do relógio desta história, não uma promessa medida.

## Diferente do vídeo anterior

Sem busto, sem notebook, sem aparelho 3D e sem especialidades girando. A troca de escuro para claro acontece uma vez, quando o chat acende.

## Som

Sem música nem batida. `som.ts` gera `render/som-completa.wav`; os tempos são os de `filme.js`.

- **Destaque 1, a tela acende (3,5 s):** um tom só, que ganha harmônicos conforme a luz chega neles.
- **Voz (6,2 s):** quinze sílabas viram notas; as mesmas notas voltam quando as palavras aparecem.
- **Escala de dor (12,5 s):** o tom acompanha o dedo, com uma nota por número.
- **Ficha (15,3 s):** uma nota por resposta; as quatro formam um acorde que volta na tela do médico (27,5 s).
- **Destaque 2, a noite (24,2 s):** o tom afunda na madrugada e volta claro; a força é a velocidade do relógio.

Trocar só o som: `bun som.ts` e depois `ffmpeg -i render/previa-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=4.2dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/atendimento-completa.mp4`
