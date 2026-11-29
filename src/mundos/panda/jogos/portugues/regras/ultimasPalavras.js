// ============================================================
// A regra de ouro: a mesma palavra (e a mesma imagem) nunca se repete
// seguida, nem entre jogos diferentes (letras, sopa e caixa). Lembra-se das
// últimas palavras que saíram, enquanto a app está aberta.
// ============================================================
import { proximaPalavra, proximasPalavras } from './memoria'

const LEMBRAR = 8
let ultimas = []

/** Se a palavra saiu há pouco, em qualquer jogo. */
export const saiuHaPouco = (palavra) => ultimas.includes(palavra)

export const lembrar = (palavras) => {
  ultimas = [...ultimas, ...palavras].slice(-LEMBRAR)
}

/**
 * Como proximaPalavra, mas nunca uma das últimas que saíram em qualquer jogo,
 * nem uma das `proibidas`. Se não sobrar nenhuma, só se evita a última (e as proibidas).
 */
export async function palavraNova(saco, todas, proibidas = []) {
  const evitar = [...ultimas, ...proibidas]
  const sobra = todas.some((p) => !evitar.includes(p))
  const palavra = await proximaPalavra(saco, todas, sobra ? evitar : [...ultimas.slice(-1), ...proibidas])
  lembrar([palavra])
  return palavra
}

/**
 * Como proximasPalavras, mas nunca com as últimas que saíram em qualquer jogo, nem com as
 * `proibidas`. Se não sobrarem que cheguem, deixam de se evitar as últimas mais antigas.
 */
export async function palavrasNovas(saco, todas, quantidade, proibidas = []) {
  let recentes = ultimas
  const livres = () => todas.filter((p) => !recentes.includes(p) && !proibidas.includes(p)).length
  while (recentes.length > 0 && livres() < quantidade) recentes = recentes.slice(1)
  const palavras = await proximasPalavras(saco, todas, quantidade, [...recentes, ...proibidas])
  lembrar(palavras)
  return palavras
}
