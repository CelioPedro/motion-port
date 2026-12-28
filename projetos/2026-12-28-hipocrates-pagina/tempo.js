// Instantes da construção, usados pela imagem (filme.js) e pelo som (som.ts).
// digita: uma tecla por caractere, com o intervalo variando como em uma mão de verdade
const digita = (t0, passo, frase) => { let t = t0; return [...frase].map((c, i) => { const v = +t.toFixed(3); t += passo * (1 + 0.28 * Math.sin(i * 2.4 + frase.length)) * (c === " " ? 1.35 : 1); return v; }); };
export const DUR = 13.2;
export const L1 = digita(1.95, 0.054, "MEDICINA COM IA:"), L2 = digita(3.0, 0.054, "REDEFININDO"), L3 = digita(3.72, 0.056, "A SAÚDE");
export const X1 = digita(4.3, 0.05, "A Inteligência por"), X2 = digita(5.3, 0.05, "trás do Cuidado");
// [começa a arrastar, encaixa]
export const FITA = [0.45, 2.3], MENU = [1.2, 1.75], CARTOES = [[5.75, 6.3], [6.0, 6.55], [6.25, 6.8]], DIRETORIA = [[6.7, 7.15], [6.95, 7.35], [7.1, 7.5]], EQUIPE = [7.3, 8.3], CHAT = [7.75, 8.45], RODAPE = 8.6, RECUO = [8.75, 11.1];
export const ICONES = 2.86, DESC = 2.98, FUTURO = 4.14, SELO = 4.24, APOIO = 6.02;
