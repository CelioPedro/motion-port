// Instantes da abertura, usados pela imagem (filme.js) e pelo som.
// digita: uma tecla por letra (sem os espaços), com o intervalo variando como em uma mão de verdade
const digita = (t0, passo, n) => { let t = t0; return Array.from({ length: n }, (_, i) => { const v = +t.toFixed(3); t += passo * (1 + 0.28 * Math.sin(i * 2.4 + n)); return v; }); };
export const DUR = 12.4;
export const CLARO = [0.75, 1.3], OLA = digita(1.2, 0.15, 3), PONTO = 1.72, ESCURO = [2.15, 2.95], COBRE = 2.66; // o cursor se alarga; o ponto final cresce e em COBRE já tomou a tela
export const EUSOU = 2.8, NOME = digita(2.95, 0.056, 10), SAI1 = 4.25;
export const FAZ = digita(4.5, 0.052, 24), SAI2 = 6.4;
export const DETALHES = digita(6.7, 0.052, 21);
// moldura: nasce nas mãos, sobe até o olhar e abre até passar da tela (em CHEIA a foto já tomou o quadro)
export const NASCE = 7.25, SOBE = [7.9, 8.55], ABRE = [9.0, 9.95], CHEIA = 9.55, ASSINA = digita(9.85, 0.056, 10), CARGO = 10.4, SITE = 10.6;
