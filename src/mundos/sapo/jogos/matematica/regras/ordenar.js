// ============================================================
// Ordenar os números (nível 2 da Ilha do Sapo): um tabuleiro de madeira
// com casas vazias e, por baixo, fichas com números baralhados. A criança
// põe as fichas por ordem: primeiro o mais pequeno, depois o seguinte...
//   [ ][ ][ ][ ][ ]      fichas: 3 1 5 2 4   →   [1][2][3][4][5]
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'

/**
 * Em cada faixa etária (a sequência muda de vez para vez):
 * - 3–4: 5 números seguidos, a começar entre 1 e 6 (ex.: 1 a 5, 4 a 8)
 * - 5–6: 10 números seguidos, a começar entre 1 e 11 (ex.: 1 a 10, 7 a 16)
 * - 7–8: 10 seguidos a começar entre 5 e 15, ou de 2 em 2: os pares (a
 *   começar no 2, 4... até 12) ou os ímpares (a começar no 1, 3... até 11)
 */
export const COLUNAS = 5

/**
 * A sequência certa (por ordem) de uma pergunta e o seu tipo:
 * 'seguidos' (1, 2, 3...), 'pares' (2, 4, 6...) ou 'impares' (1, 3, 5...).
 */
function sequenciaDe(escalao, aleatorio) {
  const seguidos = (inicio, quantos, passo = 1) => Array.from({ length: quantos }, (_, i) => inicio + i * passo)
  const entre = (min, max) => min + Math.floor(aleatorio() * (max - min + 1))
  if (escalao === '3-4') return { tipo: 'seguidos', sequencia: seguidos(entre(1, 6), 5) }
  if (escalao === '5-6') return { tipo: 'seguidos', sequencia: seguidos(entre(1, 11), 10) }
  // 7–8: metade das vezes de 2 em 2 (pares ou ímpares); nas outras, 10 seguidos
  if (aleatorio() < 0.5) {
    return aleatorio() < 0.5
      ? { tipo: 'pares', sequencia: seguidos(2 * entre(1, 6), 10, 2) }
      : { tipo: 'impares', sequencia: seguidos(2 * entre(0, 5) + 1, 10, 2) }
  }
  return { tipo: 'seguidos', sequencia: seguidos(entre(5, 15), 10) }
}

/**
 * Cria uma pergunta: { tipo, sequencia: [1, 2, ...], fichas: [3, 1, ...] }
 * - tipo: 'seguidos', 'pares' ou 'impares' (de 2 em 2: o jogo mostra uma ajuda)
 * - sequencia: os números pela ordem certa (é a ordem das casas do tabuleiro)
 * - fichas: os números sem o primeiro (já vem posto no tabuleiro, para a
 *   criança saber onde começa), baralhados (nunca já por ordem)
 */
export function criarOrdenacao(escalao, aleatorio = Math.random) {
  const { tipo, sequencia } = sequenciaDe(escalao, aleatorio)
  const resto = sequencia.slice(1)
  let fichas = baralhar(resto, aleatorio)
  // Se o baralhar os deixou por ordem, roda-os um lugar (assim há sempre o que fazer)
  if (fichas.every((n, i) => n === resto[i])) fichas = [...fichas.slice(1), fichas[0]]
  return { tipo, sequencia, fichas }
}

/** A "chave" de uma pergunta (para a seguinte nunca ser a mesma sequência): ex.: 'pares-4'. */
export const chaveDaOrdenacao = (pergunta) => `${pergunta.tipo}-${pergunta.sequencia[0]}`

/** Se `numero` é o que vai a seguir, com `postos` números já no tabuleiro. */
export function eOProximo(pergunta, postos, numero) {
  return pergunta.sequencia[postos] === numero
}
