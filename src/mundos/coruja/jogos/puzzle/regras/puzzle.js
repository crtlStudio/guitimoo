// ============================================================
// Regras do jogo "Puzzle" (Vila da Coruja, nível 2): uma pessoa ou um animal
// cortado em partes; a criança põe cada parte no seu lugar.
//
// O tabuleiro é um retângulo; cada parte é um pedaço dele (x, y, l, a em
// frações de 0 a 1). Funções puras, com testes ao lado.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { escolherSemRepetir, lembrarRecente } from '../../../../../comum/sorteio/recentes'
import { comForma } from './forma'

/** As figuras: as pessoas e os animais (as imagens estão em imagens/puzzle/, com o id como nome). */
export const PESSOAS = [
  'agricultor', 'astronauta', 'bombeiro', 'cantor', 'cientista', 'construtor', 'cozinheiro',
  'jogador', 'mecanico', 'medico', 'piloto', 'pintor', 'policia', 'professor',
]
export const ANIMAIS = [
  'leao', 'tigre', 'elefante', 'girafa', 'zebra', 'panda', 'urso', 'macaco', 'cao', 'gato',
  'coelho', 'cavalo', 'vaca', 'ovelha', 'pato', 'pinguim', 'coruja', 'sapo', 'tartaruga',
  'hipopotamo', 'rinoceronte', 'lobo', 'foca', 'galinha',
]
export const FIGURAS = [
  ...PESSOAS.map((id) => ({ id, tipo: 'pessoa' })),
  ...ANIMAIS.map((id) => ({ id, tipo: 'animal' })),
]

/** Quantas figuras (puzzles) tem um jogo. */
export const PUZZLES = 5

const TERCO = 1 / 3

/**
 * Os cortes de cada nível, em filas (de cima para baixo):
 * - Fácil: 3 tiras (a cabeça, o meio, os pés)
 * - Médio: 5 partes (a cabeça inteira; o meio e os pés, cada um em 2)
 * - Difícil: 6 partes (3 filas de 2)
 */
const FILAS = {
  '3-4': [1, 1, 1],
  '5-6': [1, 2, 2],
  '7-8': [2, 2, 2],
}

/** As partes do tabuleiro num nível: [{ id, x, y, l, a }] (frações de 0 a 1). */
export function partesDoNivel(escalao) {
  const filas = FILAS[escalao] ?? FILAS['3-4']
  return filas.flatMap((colunas, fila) =>
    Array.from({ length: colunas }, (_, coluna) => ({
      id: `${fila}-${coluna}`,
      x: coluna / colunas,
      y: fila * TERCO,
      l: 1 / colunas,
      a: TERCO,
    })),
  )
}

/**
 * Os sítios onde as partes ficam espalhadas, em cqw (centros), dos dois lados
 * do tabuleiro. Cada fila tem lugar para uma parte larga ou duas estreitas.
 * À esquerda há menos filas: em cima está a figura inteira (o modelo).
 */
const FILAS_SOLTAS = [
  { x: 17.5, y: 30 },
  { x: 17.5, y: 44.5 },
  { x: 82.5, y: 15.5 },
  { x: 82.5, y: 30 },
  { x: 82.5, y: 44.5 },
]
const MEIA_FILA = 8 // de uma fila inteira ao centro de cada metade (cqw)

/**
 * Espalha as partes pelas filas: as largas ocupam uma fila; as estreitas,
 * meia. Devolve as partes com `solta: { x, y, rodar }` (centro em cqw e graus).
 */
export function espalhar(partes, aleatorio = Math.random) {
  const filas = baralhar(FILAS_SOLTAS, aleatorio)
  const largas = partes.filter((p) => p.l === 1)
  const estreitas = partes.filter((p) => p.l < 1)
  const lugares = [
    ...largas.map((_, i) => filas[i]),
    ...baralhar(
      filas.slice(largas.length).flatMap((f) => [
        { x: f.x - MEIA_FILA, y: f.y },
        { x: f.x + MEIA_FILA, y: f.y },
      ]),
      aleatorio,
    ),
  ]
  const tremer = () => (aleatorio() - 0.5) * 1.5
  return baralhar(
    [...largas, ...estreitas].map((parte, i) => ({
      ...parte,
      solta: {
        x: lugares[i].x + tremer(),
        y: lugares[i].y + tremer(),
        rodar: Math.round((aleatorio() - 0.5) * 14),
      },
    })),
    aleatorio,
  )
}

/**
 * Uma ronda: a figura (sem repetir as `recentes`, ids) e as partes já
 * espalhadas e com forma de peça (`forma`, ver forma.js). Devolve { figura, partes, recentes } (as recentes já com esta).
 */
export function criarRonda(escalao, recentes = [], aleatorio = Math.random) {
  const figura = escolherSemRepetir(FIGURAS, (f) => f.id, recentes, aleatorio)
  return {
    figura,
    partes: espalhar(comForma(partesDoNivel(escalao), aleatorio), aleatorio),
    recentes: lembrarRecente(recentes, figura.id, 20),
  }
}
