---
name: publicar
description: Processo de publicação do Célio Pedro no Instagram e no Threads, do material pronto em publicados/ até o post no ar e registrado. Use sempre que o pedido envolver postar, publicar, programar, responder comentários, preparar posts, escolher o que postar, adaptar um vídeo ou carrossel para outra rede, ou analisar como os posts foram, mesmo que ele só diga "vamos postar" ou "sobe esse". Para escrever ou melhorar o texto, use junto a skill copy.
---

# Publicar

O objetivo é um só: conversa no WhatsApp com dono de negócio. O perfil é a vitrine de quem chega, e o Threads é onde se puxa conversa.

## Onde está cada coisa
| O quê | Onde |
|---|---|
| Peça pronta, capa e legenda | `publicados/<data>-<nome>/`, texto em `LEGENDAS.md` |
| Ideia, dor e público de cada peça | `projetos/<data>-<nome>/ROTEIRO.md` |
| Posts do Threads e o registro deles | `publicados/threads/<data>-<lote>.md` |
| Pautas e ganchos já usados | `ideias/PAUTAS.md` (skill `conteudo`) |
| Números de cada peça | `publicados/RESULTADOS.md` |
| O que o Célio já aprovou ou recusou | memória `motion-portfolio` |

Os `.mp4` não vão para o git: a cópia do computador é a única. Nunca apagar. Vídeo novo é feito na outra seção; aqui se publica.

## Etapas
1. **Escolher.** Ver o que já foi ao ar (registro e perfil) para não repetir gancho.
2. **Escrever** com a skill `copy`, para a rede certa. Legenda do Instagram não se cola no Threads: lá ela parece anúncio.
3. **Conferir.** No Threads, rodar `node .claude/skills/publicar/scripts/conferir.mjs <arquivo.md>`.
4. **Aprovar.** Mostrar ao Célio o texto exato, a mídia e a conta. Publicar só o que ele aprovou, sem mudar palavra depois.
5. **Publicar** pelo navegador integrado. O login é sempre dele.
6. **Verificar** abrindo o post no perfil: texto inteiro, mídia certa, capa certa.
7. **Registrar** data e link no arquivo do lote. Se algo não subiu, registrar também. Abrir a linha da peça em `publicados/RESULTADOS.md` e o gancho em `ideias/PAUTAS.md`.

## Regras que valem nas duas redes
- Protótipo é apresentado como protótipo. Nada de cliente, número ou depoimento inventado.
- TIU 26 tem mídia de terceiros: só portfólio, nunca anúncio. Aplicar sem alertar de novo.
- Vídeo com computador ou celular em 3D leva o crédito que está no `LEGENDAS.md`.
- Não propor calendário nem prazo: ele publica quando o material está pronto.
- Curtir, seguir e responder outras pessoas também é agir em nome dele: só com aprovação do texto e do alvo.

## Por rede
- Instagram: ler `references/instagram.md`.
- Threads: ler `references/threads.md`.
