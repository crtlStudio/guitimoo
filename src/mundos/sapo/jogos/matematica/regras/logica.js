// ============================================================
// Jogo da Lógica (dentro da Matemática): uma fila de cubinhos com um
// padrão de cores e um "?" — qual é o cubinho que falta?
//   🟦 🟥 🟦 🟥 🟦 ❓   → 🟥
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'

/** As cores dos cubinhos (há uma imagem para cada uma). */
export const CORES = ['vermelho', 'azul', 'verde', 'amarelo', 'laranja']

/**
 * Os padrões de cada faixa etária, com letras: cada letra é uma cor
 * diferente ('ab' = azul, vermelho, azul, vermelho...).
 * - quantos: quantos cubinhos tem a fila (com o "?")
 * - noMeio: se o "?" pode aparecer a meio da fila (senão, é sempre o último)
 * - opcoes: quantos cubinhos há para escolher
 */
export const NIVEIS = {
  '3-4': { padroes: ['ab'], quantos: 6, noMeio: false, opcoes: 3 },
  '5-6': { padroes: ['ab', 'aab', 'abb', 'abc'], quantos: 7, noMeio: false, opcoes: 3 },
  '7-8': { padroes: ['aab', 'abb', 'abc', 'aabb', 'abac', 'abcd'], quantos: 8, noMeio: true, opcoes: 4 },
}

/**
 * As Sequências (nível 2 da Ilha do Sapo): o mesmo jogo, com padrões de
 * grupos de cubinhos, ex.:
 *   'abc'    → 1 azul | 1 verde | 1 amarelo | 1 azul | ...
 *   'aabccc' → 2 azuis | 1 verde | 3 amarelos | 2 azuis | ...
 * As filas são mais compridas: o padrão aparece pelo menos uma vez inteiro
 * antes do "?" (para se poder descobrir).
 */
export const NIVEIS_SEQUENCIAS = {
  '3-4': { padroes: ['ab', 'abc'], quantos: 7, noMeio: false, opcoes: 3 },
  '5-6': { padroes: ['abc', 'aab', 'abb', 'aabc'], quantos: 8, noMeio: false, opcoes: 3 },
  // No Difícil faltam 2 (em sítios diferentes da fila)
  '7-8': { padroes: ['aabc', 'abbc', 'aabbc', 'aabccc', 'abbccc'], quantos: 11, noMeio: true, opcoes: 4, buracos: 2 },
}

/**
 * Cria uma pergunta de lógica (com `niveis` = NIVEIS_SEQUENCIAS, das Sequências):
 *   { fila: ['azul', 'vermelho', 'azul', null, ...], buraco: 3, resposta: 'vermelho',
 *     opcoes: ['verde', 'vermelho', 'azul'], padrao: 'ab' }
 * - fila: as cores pela ordem; no lugar do "?" está null
 * - buraco: a posição do "?" (o 1.º, se houver mais)
 * - buracos, respostas: todos os "?" (por ordem) e o que vai em cada um
 *   (com `buracos: 2` no nível faltam 2, em sítios diferentes; senão, só 1)
 * - opcoes: as respostas e outras cores, baralhadas (sem repetidas)
 */
export function criarPergunta(escalao, aleatorio = Math.random, niveis = NIVEIS, itens = CORES) {
  const nivel = niveis[escalao] ?? niveis['3-4']
  const padrao = nivel.padroes[Math.floor(aleatorio() * nivel.padroes.length)]
  const letras = [...new Set(padrao)]
  // Cada letra do padrão fica com uma cor (ou um desenho) diferente, ao calhas
  const cores = baralhar(itens, aleatorio)
  const corDe = Object.fromEntries(letras.map((letra, i) => [letra, cores[i]]))

  const completa = Array.from({ length: nivel.quantos }, (_, i) => corDe[padrao[i % padrao.length]])

  // O "?": o último, ou (7–8) qualquer um depois de o padrão aparecer uma vez inteiro
  const primeiroPossivel = nivel.noMeio ? padrao.length : nivel.quantos - 1
  const buraco = primeiroPossivel + Math.floor(aleatorio() * (nivel.quantos - primeiroPossivel))
  // Mais "?" (Difícil): noutros sítios possíveis, ao calhas
  // (só se sorteia quando há mais de um: com um só, o resto fica como sempre foi)
  const outrosSitios =
    (nivel.buracos ?? 1) > 1
      ? baralhar(
          Array.from({ length: nivel.quantos - primeiroPossivel }, (_, i) => primeiroPossivel + i).filter((i) => i !== buraco),
          aleatorio,
        )
      : []
  const buracos = [buraco, ...outrosSitios.slice(0, (nivel.buracos ?? 1) - 1)].sort((a, b) => a - b)
  const respostas = buracos.map((i) => completa[i])
  const fila = completa.map((cor, i) => (buracos.includes(i) ? null : cor))

  // As opções: as respostas, as outras cores do padrão e (se faltarem) cores novas
  const certas = [...new Set(respostas)]
  const doPadrao = baralhar(
    letras.map((l) => corDe[l]).filter((c) => !certas.includes(c)),
    aleatorio,
  )
  const novas = baralhar(
    itens.filter((c) => !Object.values(corDe).includes(c)),
    aleatorio,
  )
  const outras = [...doPadrao, ...novas].slice(0, Math.max(0, nivel.opcoes - certas.length))
  const opcoes = baralhar([...certas, ...outras], aleatorio)

  return { fila, buraco: buracos[0], resposta: respostas[0], buracos, respostas, opcoes, padrao }
}

/**
 * Os desenhos das Sequências (os nomes dos ícones de comum/imagens/icones_gerais),
 * por temas: cada fila usa um tema só (ex.: bola | bola | foguetão | ...).
 * Cada tema tem pelo menos 5, para haver desenhos que chegam para o padrão
 * e para as opções.
 */
export const TEMAS_DE_ICONES = {
  brinquedos: ['bola_futebol', 'bola_basquete', 'foguetao', 'dado', 'guitarra', 'comboio', 'aviao'],
  frutas: ['maca', 'banana', 'morango', 'uvas', 'pera', 'laranja'],
  animais: ['gato', 'cao', 'coelho', 'pato', 'pintainho', 'vaca', 'ovelha'],
  ceu: ['sol', 'lua', 'estrela', 'nuvem', 'arco_iris', 'raio'],
  natureza: ['flor', 'arvore', 'girasol', 'borboleta', 'abelha', 'rosa'],
}

/**
 * Uma pergunta das Sequências: ao calhas, uma fila de cubinhos de cores ou
 * uma fila de desenhos de um tema (brinquedos, frutas, animais...).
 * Devolve a pergunta de criarPergunta e mais `tema`: 'cubos' ou o nome do tema.
 * Com `soDesenhos`, nunca sai a dos cubinhos.
 */
export function criarSequencia(escalao, aleatorio = Math.random, soDesenhos = false) {
  const temas = [...(soDesenhos ? [] : ['cubos']), ...Object.keys(TEMAS_DE_ICONES)]
  const tema = temas[Math.floor(aleatorio() * temas.length)]
  const itens = tema === 'cubos' ? CORES : TEMAS_DE_ICONES[tema]
  return { ...criarPergunta(escalao, aleatorio, NIVEIS_SEQUENCIAS, itens), tema }
}

/** Se a cor (ou o desenho) escolhida é a que falta. */
export function respostaCertaLogica(pergunta, cor) {
  return cor === pergunta.resposta
}
