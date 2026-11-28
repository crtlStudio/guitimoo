// ============================================================
// Encontra os números (nível 3 da Ilha do Sapo): uma imagem cortada em
// pedaços, espalhados pelo ecrã com cortes largos entre eles. Por TRÁS dos
// pedaços há números escondidos: só espreitam pelos cortes. A criança tem
// de os descobrir e tocar no número (não no pedaço).
//
// Medidas em cqw (1% da largura do palco, que tem 100 × 56,25), a contar do
// canto de cima à esquerda da área do quadro (AREA).
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { TEMAS_DE_ICONES } from './logica'
import { escolherZona } from './puzzle'

/** A área dos pedaços: largura (a altura é 16:9, como as imagens). */
export const AREA = { largura: 70, altura: (70 * 9) / 16 }

/**
 * Em cada faixa etária:
 * - colunas × linhas: os pedaços da imagem
 * - corte: a largura dos cortes entre os pedaços (cqw)
 * - quantos: quantos números estão escondidos
 * - numeros: de onde vêm os números [mínimo, máximo]
 * - tamanho: a altura dos números, em vezes a largura do corte (maior =
 *   mais tapado pelos pedaços: só a parte do meio espreita pelo corte)
 * - cruzamentos: os números ficam nos cruzamentos dos cortes (vê-se mais:
 *   uma cruz), em vez de no meio de um corte
 * - visivel: quanto se vê o que espreita (0 a 1)
 * - enganos: quantos ícones há para confundir (frutas, animais...)
 * - falsos: quantos números FALSOS há para confundir (outros números, que
 *   não estão na lista para encontrar)
 */
export const NIVEIS_ENCONTRAR = {
  '3-4': { colunas: 4, linhas: 3, corte: 4, quantos: 1, numeros: [1, 5], tamanho: 1.9, cruzamentos: true, visivel: 0.95, enganos: 6, falsos: 3 },
  '5-6': { colunas: 5, linhas: 3, corte: 3.6, quantos: 2, numeros: [1, 9], tamanho: 2, cruzamentos: false, visivel: 0.85, enganos: 8, falsos: 5 },
  '7-8': { colunas: 6, linhas: 4, corte: 3.2, quantos: 3, numeros: [2, 20], tamanho: 2.1, cruzamentos: false, visivel: 0.75, enganos: 10, falsos: 8 },
}

/** As cores dos números escondidos (cada um de uma cor, para confundir). */
export const CORES_DOS_NUMEROS = ['#e86fb0', '#4a90e2', '#3fa34d', '#f08b3e', '#9b6ad6', '#ffc83d', '#e5483f', '#2bb3a8']

/** Os ícones que podem servir de "enganos" (os das Sequências: frutas, animais, brinquedos...). */
const ICONES = [...new Set(Object.values(TEMAS_DE_ICONES).flat())]

/** O tamanho de cada pedaço (cqw), com os cortes entre eles. */
export function tamanhoDoPedaco({ colunas, linhas, corte }) {
  return {
    largura: (AREA.largura - (colunas - 1) * corte) / colunas,
    altura: (AREA.altura - (linhas - 1) * corte) / linhas,
  }
}

/**
 * Os sítios possíveis para esconder um número (o centro, em cqw da área),
 * todos baralhados: ao longo de um corte (entre dois pedaços) e, com
 * `cruzamentos` (Fácil), também nos cruzamentos dos cortes. Cada sítio fica
 * um bocadinho desviado do meio do corte (assim nunca está sempre igual).
 * Ao longo de um corte, o número fica sempre LONGE DO MEIO do lado das
 * peças: é aí que estão as orelhas do puzzle, que o podiam tapar todo.
 * Cada sítio tem:
 * - nome (ex.: 'v1-0': o corte vertical 1, ao lado da linha 0), para o
 *   seguinte não sair no mesmo sítio (ver criarProcura);
 * - vizinhos: as peças à volta, e para que lado cada uma se afasta para o
 *   corte ficar aberto ({ indice, dx, dy }: -1, 0 ou 1).
 */
function sitiosPossiveis(nivel, aleatorio) {
  const { colunas, linhas, corte, cruzamentos } = nivel
  const { largura, altura } = tamanhoDoPedaco(nivel)
  const xDoCorte = (k) => (k + 1) * largura + k * corte + corte / 2 // o corte vertical k
  const yDoCorte = (k) => (k + 1) * altura + k * corte + corte / 2 // o corte horizontal k
  const ao = (min, max) => min + aleatorio() * (max - min)
  const desvio = () => ao(-0.25, 0.25) * corte // para um lado ou para o outro do meio do corte
  // Ao longo de um lado: perto de uma ponta ou da outra, nunca no meio (a orelha)
  const aoLongo = () => (aleatorio() < 0.5 ? ao(0.16, 0.3) : ao(0.7, 0.84))
  const indice = (coluna, linha) => linha * colunas + coluna
  const sitios = []
  if (cruzamentos) {
    for (let i = 0; i < colunas - 1; i++) {
      for (let j = 0; j < linhas - 1; j++) {
        sitios.push({
          nome: `c${i}-${j}`,
          x: xDoCorte(i) + desvio(),
          y: yDoCorte(j) + desvio(),
          vizinhos: [
            { indice: indice(i, j), dx: -1, dy: -1 },
            { indice: indice(i + 1, j), dx: 1, dy: -1 },
            { indice: indice(i, j + 1), dx: -1, dy: 1 },
            { indice: indice(i + 1, j + 1), dx: 1, dy: 1 },
          ],
        })
      }
    }
  }
  // Ao longo de um corte vertical, ao lado de um pedaço
  for (let i = 0; i < colunas - 1; i++) {
    for (let j = 0; j < linhas; j++) {
      sitios.push({
        nome: `v${i}-${j}`,
        x: xDoCorte(i) + desvio(),
        y: j * (altura + corte) + altura * aoLongo(),
        vizinhos: [
          { indice: indice(i, j), dx: -1, dy: 0 },
          { indice: indice(i + 1, j), dx: 1, dy: 0 },
        ],
      })
    }
  }
  // Ao longo de um corte horizontal
  for (let j = 0; j < linhas - 1; j++) {
    for (let i = 0; i < colunas; i++) {
      sitios.push({
        nome: `h${j}-${i}`,
        x: i * (largura + corte) + largura * aoLongo(),
        y: yDoCorte(j) + desvio(),
        vizinhos: [
          { indice: indice(i, j), dx: 0, dy: -1 },
          { indice: indice(i, j + 1), dx: 0, dy: 1 },
        ],
      })
    }
  }
  return baralhar(sitios, aleatorio)
}

/**
 * Cria uma procura:
 *   { zona, colunas, linhas, corte, pedacos: [{ x, y, rodar }], escondidos: [...], visivel }
 * - zona: a imagem e o bocado dela (das ZONAS do puzzle; nunca a mesma
 *   imagem seguida: ver escolherZona)
 * - pedacos: o desvio de cada pedaço (cqw) e quanto está rodado (graus), para
 *   parecerem espalhados à mão (menor do que o corte: os cortes continuam abertos)
 * - encaixes: as orelhas de puzzle entre pedaços vizinhos (como no Puzzle:
 *   ver criarPuzzle em regras/puzzle.js)
 * - escondidos: [{ numero, cor, x, y, rodar, tamanho }]: cada número, a sua
 *   cor (todas diferentes), o centro (cqw da área, num corte), quanto está
 *   rodado e a altura (cqw); os números e os sítios são todos diferentes e
 *   afastados uns dos outros
 * - enganos: [{ icone | numero, cor, x, y, rodar, tamanho, escondido }]:
 *   coisas para confundir: ícones (frutas, animais...) e números FALSOS (que
 *   não estão na lista); uns escondidos nos cortes, como os números certos
 *   (escondido: true), outros soltos pelo quadro, por cima dos pedaços
 * `antes` = { imagens, zona, sitios, numeros } (o que saiu antes: as imagens
 * e a zona, ver escolherZona; os nomes dos sítios dos números e os números a
 * encontrar: nenhum se repete na procura seguinte).
 */
export function criarProcura(escalao, aleatorio = Math.random, antes = {}) {
  const nivel = NIVEIS_ENCONTRAR[escalao] ?? NIVEIS_ENCONTRAR['3-4']
  const { colunas, linhas, corte, quantos, numeros: [minimo, maximo] } = nivel
  const zona = escolherZona(aleatorio, antes)
  const tamanho = corte * nivel.tamanho
  const ao = (min, max) => min + aleatorio() * (max - min)

  const todos = Array.from({ length: maximo - minimo + 1 }, (_, i) => minimo + i)
  // A regra de ouro: os números a encontrar nunca são os da vez anterior
  // (os da vez anterior vão para o fim da lista: só servem de números falsos)
  const numerosAntes = antes.numeros ?? []
  const misturados = baralhar(todos, aleatorio)
  const baralhados = [...misturados.filter((n) => !numerosAntes.includes(n)), ...misturados.filter((n) => numerosAntes.includes(n))]
  const numeros = baralhados.slice(0, quantos)
  // Os números falsos: outros do mesmo intervalo (nunca os que são para encontrar)
  const falsos = baralhados.slice(quantos, quantos + nivel.falsos)
  // As coisas para confundir: os ícones e os números falsos, misturados
  const coisas = baralhar(
    [
      ...baralhar(ICONES, aleatorio)
        .slice(0, nivel.enganos)
        .map((icone) => ({ icone })),
      ...falsos.map((numero) => ({ numero })),
    ],
    aleatorio,
  )

  // Os sítios nos cortes: os primeiros possíveis que fiquem afastados dos já
  // escolhidos (primeiro os dos números, depois os das coisas escondidas)
  const nosCortes = Math.ceil(coisas.length / 2) // metade das coisas fica nos cortes
  // Os números nunca saem nos sítios onde estavam da vez anterior (a regra de ouro)
  const sitiosAntes = antes.sitios ?? []
  const possiveis = sitiosPossiveis(nivel, aleatorio)
  const ordem = [...possiveis.filter((s) => !sitiosAntes.includes(s.nome)), ...possiveis.filter((s) => sitiosAntes.includes(s.nome))]
  const escolhidos = []
  for (const sitio of ordem) {
    if (escolhidos.length === quantos + nosCortes) break
    if (escolhidos.every((s) => Math.hypot(s.x - sitio.x, s.y - sitio.y) > tamanho * 1.5)) escolhidos.push(sitio)
  }

  const cores = baralhar(CORES_DOS_NUMEROS, aleatorio)
  const escondidos = numeros.map((numero, i) => ({
    numero,
    cor: cores[i % cores.length],
    sitio: escolhidos[i].nome,
    x: escolhidos[i].x,
    y: escolhidos[i].y,
    rodar: Math.round(ao(-20, 20)),
    tamanho,
  }))

  // As coisas para confundir: nos outros sítios dos cortes e, as outras,
  // soltas pelo quadro, por cima dos pedaços (ao calhas, mas nunca por cima
  // de um número certo: tapava-o)
  const soltoLonge = () => {
    const longe = (sitio) => Math.min(...escondidos.map((e) => Math.hypot(e.x - sitio.x, e.y - sitio.y)))
    let melhor = null
    for (let t = 0; t < 40; t++) {
      const sitio = { x: ao(3, AREA.largura - 3), y: ao(3, AREA.altura - 3) }
      if (!melhor || longe(sitio) > longe(melhor)) melhor = sitio
      if (longe(sitio) > tamanho * 1.6) return sitio
    }
    return melhor // o mais longe de todos os que se tentaram
  }
  const enganos = coisas.map((coisa, i) => {
    const sitio = escolhidos[quantos + i] ?? soltoLonge()
    return {
      ...coisa,
      cor: cores[(quantos + i) % cores.length],
      x: sitio.x,
      y: sitio.y,
      rodar: Math.round(ao(-30, 30)),
      tamanho: tamanho * ao(0.75, 1.05),
      escondido: Boolean(escolhidos[quantos + i]),
    }
  })
  // Cada peça um bocado desviada e rodada, como se tivessem sido largadas à
  // mão (o desvio é sempre menor do que o corte: os cortes continuam abertos)
  const pedacos = Array.from({ length: colunas * linhas }, () => ({
    x: ao(-0.25, 0.25) * corte,
    y: ao(-0.25, 0.25) * corte,
    rodar: ao(-6, 6),
  }))
  // Os números certos NUNCA podem ficar totalmente escondidos: as peças à
  // volta de cada um afastam-se dele (o corte fica mais aberto, nunca mais
  // fechado) e quase não rodam (rodadas, as pontas tapavam o corte)
  for (const sitio of escolhidos.slice(0, quantos)) {
    for (const { indice, dx, dy } of sitio.vizinhos) {
      const peca = pedacos[indice]
      if (dx) peca.x = dx * Math.abs(peca.x)
      if (dy) peca.y = dy * Math.abs(peca.y)
      peca.rodar = Math.max(-2, Math.min(2, peca.rodar))
    }
  }
  const sinal = () => (aleatorio() < 0.5 ? 1 : -1)
  const encaixes = {
    lado: Array.from({ length: linhas }, () => Array.from({ length: colunas - 1 }, sinal)),
    baixo: Array.from({ length: linhas - 1 }, () => Array.from({ length: colunas }, sinal)),
  }
  return { zona, colunas, linhas, corte, pedacos, encaixes, escondidos, enganos, visivel: nivel.visivel }
}

/** A "chave" de uma procura (para a seguinte nunca ser igual): a zona e os números. */
export const chaveDaProcura = (procura) =>
  `${procura.zona.nome}-${procura.escondidos.map((e) => e.numero).join(',')}`
