// Confere um lote de posts do Threads: node conferir.mjs <arquivo.md> (rodar na raiz do projeto)
import { readFileSync, existsSync, statSync } from 'node:fs'

const lote = readFileSync(process.argv[2], 'utf8').replace(/\r/g, '')
const posts = lote.split(/^## /m).slice(1)
let falhas = 0

for (const p of posts) {
  const nome = p.split('\n')[0]
  const texto = p.match(/~~~\n([\s\S]*?)\n~~~/)?.[1]
  const campo = c => p.match(new RegExp(`^- ${c}: (.+)$`, 'm'))?.[1].trim()
  const erros = []
  if (!texto) erros.push('sem texto entre ~~~')
  else {
    // emoji conta pelos bytes; o resto, por caractere
    const n = [...texto].reduce((s, c) => s + (/\p{Extended_Pictographic}/u.test(c) ? Buffer.byteLength(c) : 1), 0)
    console.log(`${nome}: ${n}/500`)
    if (n > 500) erros.push('passa de 500 caracteres')
    if (/https?:\/\/|is-a\.dev/.test(texto)) erros.push('link no post: levar para a resposta')
    if (/#\S/.test(texto)) erros.push('hashtag no texto: usar o campo tópico')
    if (/—/.test(texto)) erros.push('travessão')
  }
  if (!campo('tópico')) erros.push('sem tópico')
  const midia = campo('mídia')
  if (!midia) erros.push('sem campo mídia')
  else if (midia !== 'nenhuma') {
    if (!existsSync(midia)) erros.push(`arquivo não existe: ${midia}`)
    else if (statSync(midia).size > 10 * 1024 * 1024) erros.push('acima de 10 MB: o Célio precisa selecionar o arquivo')
  }
  for (const e of erros) { console.log(`  ! ${e}`); falhas++ }
}
if (!posts.length) { console.log('nenhum post encontrado'); falhas++ }
process.exit(falhas ? 1 : 0)
