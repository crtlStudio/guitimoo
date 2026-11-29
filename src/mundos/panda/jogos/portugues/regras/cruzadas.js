// ============================================================
// Palavras cruzadas: as palavras encaixam umas nas outras pelas letras iguais.
// Não existe no Fácil. Só há palavras sem acentos (as letras são as do abecedário).
// ============================================================
import palavras from '../../../dados/cruzadas.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { lembrar, saiuHaPouco } from './ultimasPalavras'

export const PALAVRAS_CRUZADAS = palavras
export const ABECEDARIO = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
export const QUANTAS_CRUZADAS = { '5-6': 5, '7-8': 6 }

/** O tamanho máximo da grelha (com os desenhos), para caber no ecrã por baixo do abecedário. */
export const MAX_LINHAS = 9
export const MAX_COLUNAS = 14

export const chave = (l, c) => `${l},${c}`

/** As casas de uma palavra: [[linha, coluna], ...]. */
export const casasDe = ({ palavra, l, c, deitada }) => [...palavra].map((_, i) => (deitada ? [l, c + i] : [l + i, c]))

/** A casa do desenho: a que está antes da 1.ª letra (à esquerda ou por cima; fica sempre vazia). */
export const casaDoDesenho = ({ l, c, deitada }) => (deitada ? [l, c - 1] : [l - 1, c])

/** A grelha das palavras postas: Map de 'l,c' → letra. */
export const grelhaDe = (postas) => new Map(postas.flatMap((p) => casasDe(p).map(([l, c], i) => [chave(l, c), p.palavra[i]])))

function limites(postas) {
  const casas = postas.flatMap((p) => [casaDoDesenho(p), ...casasDe(p)])
  const ls = casas.map(([l]) => l)
  const cs = casas.map(([, c]) => c)
  const [minL, minC] = [Math.min(...ls), Math.min(...cs)]
  return { minL, minC, linhas: Math.max(...ls) - minL + 1, colunas: Math.max(...cs) - minC + 1 }
}

/** Se a palavra pode ficar ali: cruza alguma e não encosta a nenhuma outra. */
function cabe(nova, postas, grelha) {
  // Cada palavra começa na sua casa: o número da casa é só de uma
  if (postas.some((p) => p.l === nova.l && p.c === nova.c)) return false
  // Nem dois desenhos na mesma casa
  const desenho = chave(...casaDoDesenho(nova))
  if (postas.some((p) => chave(...casaDoDesenho(p)) === desenho)) return false
  const [dl, dc] = nova.deitada ? [0, 1] : [1, 0]
  const casas = casasDe(nova)
  const [fimL, fimC] = casas.at(-1)
  if (grelha.has(chave(nova.l - dl, nova.c - dc)) || grelha.has(chave(fimL + dl, fimC + dc))) return false
  let cruza = false
  for (const [i, [l, c]] of casas.entries()) {
    const letra = grelha.get(chave(l, c))
    if (letra) {
      if (letra !== nova.palavra[i]) return false
      cruza = true
    } else if (grelha.has(chave(l + dc, c + dl)) || grelha.has(chave(l - dc, c - dl))) return false
  }
  const { linhas, colunas } = limites([...postas, nova])
  return cruza && linhas <= MAX_LINHAS && colunas <= MAX_COLUNAS
}

/** Um sítio onde a palavra encaixe nas que já lá estão, ou undefined. */
function encaixar(palavra, postas, aleatorio) {
  const grelha = grelhaDe(postas)
  const sitios = postas.flatMap((p) =>
    casasDe(p).flatMap(([l, c], n) =>
      [...palavra].flatMap((letra, i) =>
        letra !== p.palavra[n]
          ? []
          : [p.deitada ? { palavra, l: l - i, c, deitada: false } : { palavra, l, c: c - i, deitada: true }],
      ),
    ),
  )
  return baralhar(sitios, aleatorio).find((s) => cabe(s, postas, grelha))
}

/** Tenta cruzar `quantas` das palavras: [{ palavra, l, c, deitada }], ou null. */
function tentar(palavrasTodas, quantas, aleatorio) {
  const [primeira, ...resto] = baralhar(palavrasTodas, aleatorio)
  const postas = [{ palavra: primeira, l: 0, c: 0, deitada: true }]
  for (const palavra of resto) {
    if (postas.length === quantas) break
    const sitio = encaixar(palavra, postas, aleatorio)
    if (sitio) postas.push(sitio)
  }
  return postas.length === quantas ? postas : null
}

/**
 * Cruza `quantas` das palavras: { linhas, colunas, palavras: [{ palavra, l, c,
 * deitada }] }, pela ordem dos números (de cima para baixo, da esquerda para a direita).
 */
export function cruzar(palavrasTodas, quantas, aleatorio = Math.random) {
  let postas = null
  for (let vez = 0; !postas && vez < 500; vez++) postas = tentar(palavrasTodas, quantas, aleatorio)
  if (!postas) throw new Error('não há palavras que se cruzem')
  const { minL, minC, linhas, colunas } = limites(postas)
  return {
    linhas,
    colunas,
    palavras: postas.map((p) => ({ ...p, l: p.l - minL, c: p.c - minC })).sort((a, b) => a.l - b.l || a.c - b.c),
  }
}

// A regra de ouro: as palavras das duas rondas anteriores não saem na seguinte
let anteriores = []

/** Uma ronda nova (ver cruzar), sem as palavras que saíram há pouco. */
export function sortearCruzadas(escalao) {
  const nivel = QUANTAS_CRUZADAS[escalao] ? escalao : '5-6'
  const quantas = QUANTAS_CRUZADAS[nivel]
  const livres = PALAVRAS_CRUZADAS[nivel].filter((p) => !anteriores.includes(p) && !saiuHaPouco(p))
  const ronda = cruzar(livres, quantas)
  const novas = ronda.palavras.map((p) => p.palavra)
  anteriores = [...anteriores, ...novas].slice(-2 * quantas)
  lembrar(novas)
  return ronda
}
