// ============================================================
// "Plural ou singular": caixas com linhas. De um lado está 1 ou 2 desenhos com
// a palavra; do outro, a outra quantidade, com a palavra por descobrir.
// Não existe no Fácil. `erro` é uma forma errada, para as opções.
// ============================================================
import palavras from '../../../dados/plurais.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { palavrasNovas } from './ultimasPalavras'

export const PLURAIS = palavras

/**
 * Quantas caixas e quantas linhas em cada uma. A `variante` sai ronda sim, ronda
 * não: em `deIcones` linhas estão escritos o singular e o plural, e o que falta
 * são os desenhos (1 ou 2), espalhados ao lado das caixas.
 */
export const NIVEIS_DO_PLURAL = {
  '5-6': { caixas: 2, linhas: 3 },
  '7-8': { caixas: 3, linhas: 4, variante: { caixas: 2, linhas: 4, deIcones: 4 } },
}

/** Uma linha: dá-se o singular ou o plural (`dado`) e pede-se o outro (`certa`), entre 3 opções. */
export function criarLinha({ singular, plural, erro, imagem = singular }, daPlural, aleatorio = Math.random) {
  return {
    singular,
    plural,
    imagem,
    daPlural,
    dado: daPlural ? plural : singular,
    certa: daPlural ? singular : plural,
    opcoes: baralhar([singular, plural, erro], aleatorio),
  }
}

/** A imagem de um par de palavras (e o seu nome no saco): a do singular, se não disser outra. */
const imagemDe = (p) => p.imagem ?? p.singular

/**
 * Prepara o sorteio de um jogo destes. Cada ronda é { caixas: [[linha, ...], ...], icones }.
 * Metade das linhas de palavras pede o plural e metade o singular (o jogo
 * mostra-as uma a uma, à medida que a criança as faz). Nas linhas
 * `deIcones`, o que falta são os desenhos; `icones` são os espalhados (ver espalharIcones).
 */
export function criarSorteio(saco, pares, niveis) {
  // A regra de ouro: as palavras da ronda anterior não saem na seguinte
  let anteriores = []
  // No Difícil, se a ronda seguinte é a da variante (alternam sempre)
  let vezDaVariante = false

  return async (escalao) => {
    const nivel = niveis[escalao] ?? niveis['5-6']
    const { caixas, linhas, deIcones = 0 } = nivel.variante && vezDaVariante ? nivel.variante : nivel
    vezDaVariante = Boolean(nivel.variante) && !vezDaVariante
    const total = caixas * linhas
    anteriores = await palavrasNovas(saco, pares.map(imagemDe), total, anteriores)
    const tipos = baralhar(Array.from({ length: total }, (_, i) => ({ deIcones: i < deIcones, daPlural: i % 2 === 0 })))
    const todas = anteriores.map((nome, i) => ({
      ...criarLinha(pares.find((p) => imagemDe(p) === nome), tipos[i].daPlural),
      deIcones: tipos[i].deIcones,
    }))
    return {
      caixas: Array.from({ length: caixas }, (_, c) => todas.slice(c * linhas, (c + 1) * linhas)),
      icones: espalharIcones(todas.filter((l) => l.deIcones)),
    }
  }
}

export const sortearCaixas = criarSorteio('plural', PLURAIS, NIVEIS_DO_PLURAL)

/** A chave de um espaço: 'GATO' numa linha de palavras; 'GATO-1' e 'GATO-2' nos desenhos. */
export const espacosDe = (linha) => (linha.deIcones ? [`${linha.singular}-1`, `${linha.singular}-2`] : [linha.singular])

/**
 * Os desenhos espalhados dos dois lados das caixas: [{ espaco, imagem, plural,
 * x, y, inclinacao }], com o centro em cqw (o ecrã tem 100 × 56,25).
 */
export function espalharIcones(linhas, aleatorio = Math.random) {
  const soltos = linhas.flatMap((l) => espacosDe(l).map((espaco, i) => ({ espaco, imagem: l.imagem, plural: i === 1 })))
  return baralhar(soltos, aleatorio).map((icone, n) => ({
    ...icone,
    x: (n % 2 === 0 ? 11 : 89) + (aleatorio() - 0.5) * 6,
    y: 14.5 + Math.floor(n / 2) * 9 + (aleatorio() - 0.5) * 1.6,
    inclinacao: Math.round((aleatorio() - 0.5) * 20),
  }))
}
