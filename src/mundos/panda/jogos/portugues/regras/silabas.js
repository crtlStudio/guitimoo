// ============================================================
// "Conta as sílabas": quantas sílabas tem a palavra? As palavras estão em
// dados/silabas.json, já divididas (GA-TO).
// ============================================================
import palavras from '../../../dados/silabas.json'
import { palavraNova } from './ultimasPalavras'

/** As palavras de cada nível ({ palavra: 'GATO', silabas: ['GA', 'TO'] }) e os números para escolher.
 * `formar`: depois do número, ainda tem de formar as sílabas com as letras. */
export const NIVEIS_DAS_SILABAS = {
  '3-4': { lista: palavras['3-4'].map(dividir), opcoes: [1, 2, 3] }, // 1 ou 2 sílabas
  '5-6': { lista: palavras['5-6'].map(dividir), opcoes: [1, 2, 3, 4, 5] }, // 2 a 4
  '7-8': { lista: palavras['7-8'].map(dividir), opcoes: [2, 3, 4, 5, 6], formar: true }, // 3 a 5
}

function dividir(texto) {
  const silabas = texto.split('-')
  return { palavra: silabas.join(''), silabas }
}

// A regra de ouro: o número de sílabas nunca é o da palavra anterior
let ultimoNumero = null

/** Sorteia a palavra da ronda, com um número de sílabas diferente do da anterior. */
export async function palavraDasSilabas(escalao, lista) {
  const iguais = lista.filter((p) => p.silabas.length === ultimoNumero).map((p) => p.palavra)
  const palavra = await palavraNova(`silabas-${escalao}`, lista.map((p) => p.palavra), iguais)
  const ronda = lista.find((p) => p.palavra === palavra)
  ultimoNumero = ronda.silabas.length
  return ronda
}

/** Junta e ordena as letras, para comparar sem olhar à ordem. */
const ordenar = (letras) => [...letras].sort().join('')

/**
 * Se a caixa `s` tem exatamente as letras da sua sílaba (as iguais, como os
 * dois O, trocam-se). `caixaDe`: { posição da letra na palavra: caixa onde está }.
 */
export function caixaCerta(silabas, caixaDe, s) {
  const la = [...silabas.join('')].filter((_, i) => caixaDe[i] === s)
  return ordenar(la) === ordenar(silabas[s])
}
