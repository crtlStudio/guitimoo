// ============================================================
// "Palavras parecidas" (no nível 2 da Floresta do Panda): na caixa está uma
// palavra com uma parte a vermelho; fora, 4 palavras com os seus desenhos e
// só uma é parecida com ela. Há três tipos:
// - 'inicio': começa pela mesma letra (SOL → SAPATO)
// - 'fim': acaba na mesma letra (CASA → FADA)
// - 'rima': rima (GATO → SAPATO)
// No Fácil são os níveis 2, 3 e 4; no Médio e no Difícil há só as rimas.
// Regra de ouro: uma palavra que já saiu (na caixa ou fora) não volta a
// sair até se gastarem todas.
// ============================================================
import lista from '../../../dados/primeiraLetra.json'
import rimas from '../../../dados/rimas.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'

/** As palavras do começo e do fim (todas têm desenho em icones_gerais). */
export const PALAVRAS_DA_INICIAL = lista

/** As palavras que rimam, em grupos: [{ rima: 'ATO', palavras: ['GATO', ...] }, ...] */
export const RIMAS = rimas

/** A rima de cada palavra: { GATO: 'ATO', ... } */
const RIMA_DE = Object.fromEntries(rimas.flatMap(({ rima, palavras }) => palavras.map((p) => [p, rima])))

/**
 * Cada tipo: as palavras que podem sair, o que as faz parecidas (`chave`) e
 * quantas letras ficam a vermelho (`vermelhas`: do começo, ou do fim se negativo).
 */
export const TIPOS = {
  inicio: { palavras: lista, chave: (p) => p[0], vermelhas: () => 1 },
  fim: { palavras: lista, chave: (p) => p.at(-1), vermelhas: () => -1 },
  rima: { palavras: Object.keys(RIMA_DE), chave: (p) => RIMA_DE[p], vermelhas: (p) => -RIMA_DE[p].length },
}

/** Uma ronda só com estas palavras, ou null se já não chegam. */
function rondaCom(palavras, chave, aleatorio) {
  const grupos = {}
  for (const p of palavras) (grupos[chave(p)] ??= []).push(p)
  const comPar = Object.values(grupos).filter((g) => g.length >= 2)
  if (!comPar.length) return null
  const [alvo, certa] = baralhar(comPar[Math.floor(aleatorio() * comPar.length)], aleatorio)
  const outras = Object.entries(grupos)
    .filter(([k]) => k !== chave(alvo))
    .map(([, g]) => g[Math.floor(aleatorio() * g.length)])
  if (outras.length < 3) return null
  return { alvo, certa, opcoes: baralhar([certa, ...baralhar(outras, aleatorio).slice(0, 3)], aleatorio) }
}

/**
 * Uma ronda: { tipo, alvo, certa, opcoes, recomecou }
 * - alvo: a palavra da caixa; certa: a outra parecida com ela
 * - opcoes: a certa e 3 que não são parecidas (nem entre si), baralhadas
 * - usadas: as palavras que já saíram (não se repetem); quando já não chegam,
 *   recomeça com todas e `recomecou` vem true
 */
export function criarRondaInicial(usadas = [], aleatorio = Math.random, tipo = 'inicio') {
  const { palavras, chave } = TIPOS[tipo]
  const ronda = rondaCom(
    palavras.filter((p) => !usadas.includes(p)),
    chave,
    aleatorio,
  )
  return ronda ? { tipo, ...ronda, recomecou: false } : { tipo, ...rondaCom(palavras, chave, aleatorio), recomecou: true }
}

/** As palavras de uma ronda (a da caixa e as 4 de fora). */
export const palavrasDaRonda = (ronda) => [ronda.alvo, ...ronda.opcoes]

/** 'SAPATO' → 'Sapato' (a primeira letra grande). */
export const comMaiuscula = (palavra) => palavra[0] + palavra.slice(1).toLowerCase()

/** A palavra escrita em 3 partes (a do meio a vermelho): 'Sol' → ['', 'S', 'ol']; 'Gato' na rima → ['G', 'ato', '']. */
export function partesDaPalavra(palavra, tipo) {
  const escrita = comMaiuscula(palavra)
  const n = TIPOS[tipo].vermelhas(palavra)
  return n > 0 ? ['', escrita.slice(0, n), escrita.slice(n)] : [escrita.slice(0, n), escrita.slice(n), '']
}
