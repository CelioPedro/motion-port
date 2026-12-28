# Hipócrates · "Qual médico procurar?"

**Situação:** aprovado e fechado em 2026-12-28, em `publicados/2026-12-28-hipocrates/`.

- **Para quem:** dono de clínica ou consultório
- **Dor:** o paciente sabe o que sente, mas não sabe qual especialista procurar
- **Ideia:** a estátua escuta. O busto de Hipócrates é o personagem: acompanha a mensagem com o olhar, se perde entre as especialidades e, quando o sistema entra, encontra a certa.
- **Fio condutor:** a cabeça do busto. No site ela já segue o texto e o cursor; aqui ela conduz o olhar de quem assiste.
- **Formato:** 1080×1920, 30 fps, cerca de 24 s

## Cenas

| # | Tempo | Na tela | Texto | Som |
|---|---|---|---|---|
| 1 | 0,0–2,6 | Escuro. O rosto de mármore bem de perto, com uma luz só. A mensagem é digitada e os olhos seguem letra por letra | Dor de cabeça forte há três dias | teclas de celular, leves; silêncio em volta |
| 2 | 2,6–5,2 | A câmera recua. Nomes de especialidades giram em volta da cabeça, e ela vira de um para outro sem achar | Qual médico procurar? | cada nome passa de um lado para o outro; vai apertando |
| 3 | 5,2–6,8 | **Destaque 1.** Tudo para. A fita azul do site atravessa a tela e, por onde passa, o escuro vira claro | Hipócrates. | pausa e o som mais forte da primeira metade |
| 4 | 6,8–9,4 | O site abre no notebook e o busto sai da tela, maior que o aparelho | O paciente só conta o que sente. | tom aberto; o busto pousa macio |
| 5 | 9,4–12,2 | Celular: toque em "Iniciar Triagem", o chat abre e a mesma mensagem da cena 1 é enviada | (a própria conversa) | toque, teclas da cena 1, envio |
| 6 | 12,2–14,8 | A resposta chega. As especialidades voltam, agora em fila, e param em uma. O busto vira para ela | Neurologista. | a fila corre e trava num clique |
| 7 | 14,8–17,4 | Os horários saltam do celular como cartões grandes; o dedo toca em 14:00 | E já mostra os horários. | cartões um a um, toque |
| 8 | 17,4–19,4 | **Destaque 2.** O cartão tocado cresce e toma a tela; a confirmação aparece | Consulta marcada. | pausa, golpe e resolução |
| 9 | 19,4–24,0 | O busto de frente, olhando para quem assiste, com a fita azul atrás | Sua clínica pode atender assim. · CHAMAR NO WHATSAPP | tom calmo que termina limpo |

## Fundo
Uma troca só, na cena 3: a dúvida é escura, a resposta é clara. Fica claro até o fim, na cor do próprio site (`#ececef`), com o azul da fita.

## Som
- Sem música de fundo. Cada ação com o seu som.
- Dois destaques, diferentes entre si e diferentes do efeito do busto do vídeo do portfólio.
- O teclado é de celular, não o mecânico: aqui quem digita é o paciente.

## O que é real e o que é simulado
- O chat do site publicado responde sempre "Neurologista" e os horários são fixos. Por isso o sintoma do vídeo é dor de cabeça, e as cenas 5 a 8 levam o aviso "MVP · conversa demonstrativa".
- O texto fala em indicar o especialista. Não promete diagnóstico.
- Ficam de fora os números de demonstração do site: 99.9%, +85%, -40%, nota 4.9 e CRM.
- Os cartões de horário mostram "Amanhã, 15 Jul", data fixa no código. O enquadramento destaca a hora.

## Material
- Busto 3D: `hipo_opt4.glb`, o mesmo do site (11,5 MB)
- Fita azul: `wave.webp` · Fontes: Satoshi e Inter
- Site e celular: gravação já existente em `projeto-site/.reanimate/studio/hipocrates`
- Falta gravar: a conversa da triagem no celular

## Mudanças pedidas pelo Célio (valem sobre as cenas acima)

- **Busto:** gira sempre inteiro, devagar; nunca só a cabeça.
- **Abertura (0–3 s):** o produto primeiro. A intro do site roda no notebook, no escuro: "Hipócrates." / "Triagem e agendamento para clínicas." Saiu o rosto em close com a frase digitada (a frase continua no chat, na cena 5).
- **Saída do busto (3–4,7 s):** é o mesmo modelo 3D desde o primeiro quadro. Nasce dentro da tela, cresce e sai enquanto o notebook desce. A intro foi gravada sem o busto (`gravar-intro.ts`).
- **"Qual médico procurar?" (3,8–7 s):** vem logo depois, com as especialidades girando. Destaque 1 (fita) em 7–8 s, já com "O paciente só conta o que sente."
- **Cartões de horário:** moldura refeita; o celular desce e sai de trás deles.

## Som

Sem música e sem batida. `som.ts` lê os sons CC0 de `templates/sons` e gera os tons; os tempos são os de `filme.js`.

- **Fundo:** quase só presença; fechado no escuro, vira maior quando a fita passa.
- **Busto saindo da tela (3–4,7 s):** tom que desce conforme ele cresce, da direita para o centro. **Especialidades:** uma nota por nome que cruza o centro.
- **Destaque 1, a fita (7–8 s):** onda de notas de vidro da direita para a esquerda, com um acorde que abre no meio.
- **Destaque 2, o cartão (17,2–17,9 s):** acorde grave que sai do centro e abre para os lados, e duas notas em "marcada."
- **Digitação:** teclado de celular, cliques gravados curtos.

Trocar só o som: `bun som.ts` e depois `ffmpeg -i render/hipocrates-previa-sem-som.mp4 -i render/som-completa.wav -map 0:v -map 1:a -c:v copy -af "volume=2.3dB,aresample=192000,alimiter=limit=0.7:attack=1:release=60:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart render/hipocrates-completa.mp4`
