// ============================================================
// O Puzzle (nível 2 da Ilha do Sapo): um bocado da imagem da ilha, cortado
// em peças. As peças estão baralhadas ao lado; a criança arrasta cada uma
// para o seu lugar no tabuleiro.
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'

/** Quantas peças (colunas × linhas) em cada faixa etária: Fácil 3, Médio 4, Difícil 6. */
export const GRELHAS = {
  '3-4': { colunas: 3, linhas: 1 },
  '5-6': { colunas: 2, linhas: 2 },
  '7-8': { colunas: 3, linhas: 2 },
}

/**
 * As zonas que podem sair, das imagens do puzzle (todas 16:9; o nome de
 * cada `imagem` está em IMAGENS no JogoPuzzle.jsx):
 * - 'ilha': a ilha do sapo (fundo_mundo.webp)
 * - 'charco': o charco com muitos sapos (puzzle 1.jpg)
 * - 'salto': o sapo a saltar por cima do tronco (puzzle2.jpg)
 * - 'floresta': o sapo de capacete a saltar os troncos na floresta (puzzle3.webp)
 * Em % da imagem: x, y = o canto de cima à esquerda; largura (a altura é a
 * mesma percentagem, para o recorte ficar também 16:9). Para afinar, basta
 * mudar os números aqui. Os nomes não se repetem (servem para não sair a
 * mesma zona duas vezes seguidas).
 */
export const ZONAS = [
  { nome: 'casa', imagem: 'ilha', x: 42, y: 4, largura: 34 },
  { nome: 'cais', imagem: 'ilha', x: 62, y: 52, largura: 36 },
  { nome: 'legos', imagem: 'ilha', x: 8, y: 44, largura: 34 },
  { nome: 'planta', imagem: 'ilha', x: 20, y: 22, largura: 32 },
  { nome: 'grua', imagem: 'ilha', x: 52, y: 34, largura: 34 },
  { nome: 'pedras', imagem: 'ilha', x: 28, y: 32, largura: 44 },
  { nome: 'ilha', imagem: 'ilha', x: 0, y: 0, largura: 100 },
  { nome: 'charco', imagem: 'charco', x: 0, y: 0, largura: 100 },
  { nome: 'sapos-no-tronco', imagem: 'charco', x: 4, y: 48, largura: 46 },
  { nome: 'sapo-a-saltar', imagem: 'charco', x: 52, y: 44, largura: 46 },
  { nome: 'sapo-no-mergulho', imagem: 'charco', x: 30, y: 52, largura: 46 },
  { nome: 'salto', imagem: 'salto', x: 0, y: 0, largura: 100 },
  { nome: 'sapo-no-ar', imagem: 'salto', x: 18, y: 6, largura: 60 },
  { nome: 'tronco-e-flores', imagem: 'salto', x: 10, y: 46, largura: 54 },
  { nome: 'floresta', imagem: 'floresta', x: 0, y: 0, largura: 100 },
  { nome: 'sapo-de-capacete', imagem: 'floresta', x: 30, y: 22, largura: 46 },
  { nome: 'troncos-e-cogumelos', imagem: 'floresta', x: 2, y: 52, largura: 46 },
  { nome: 'trilho-da-floresta', imagem: 'floresta', x: 50, y: 40, largura: 50 },
]

/** Os nomes das imagens do puzzle (sem repetidos), pela ordem das ZONAS. */
export const IMAGENS_DO_PUZZLE = [...new Set(ZONAS.map((z) => z.imagem))]

/**
 * Escolhe a zona do puzzle seguinte, sem nunca repetir (a regra de ouro):
 * 1. a IMAGEM: uma que não saiu nos últimos puzzles (só volta a sair depois
 *    de terem saído todas as outras: com 3 imagens, a seguinte é sempre uma
 *    das que não saíram nos 2 últimos);
 * 2. a ZONA dentro dessa imagem: ao calhas, mas nunca a mesma do puzzle anterior.
 * `antes` = { imagens: [...] (as dos últimos puzzles, a mais recente no fim), zona: nome }.
 */
export function escolherZona(aleatorio = Math.random, { imagens = [], zona: zonaAntes = null } = {}) {
  const recentes = imagens.slice(-(IMAGENS_DO_PUZZLE.length - 1))
  const novas = IMAGENS_DO_PUZZLE.filter((i) => !recentes.includes(i))
  const escolhas = novas.length > 0 ? novas : IMAGENS_DO_PUZZLE.filter((i) => i !== imagens.at(-1))
  const imagem = escolhas[Math.floor(aleatorio() * escolhas.length)]
  const daImagem = ZONAS.filter((z) => z.imagem === imagem && z.nome !== zonaAntes)
  return daImagem[Math.floor(aleatorio() * daImagem.length)]
}

/**
 * Cria um puzzle: { zona, colunas, linhas, pecas, baralhadas, encaixes }
 * - pecas: [{ id, coluna, linha }], pela ordem do tabuleiro
 * - baralhadas: os ids das peças pela ordem em que aparecem ao lado
 *   (nunca já pela ordem do tabuleiro)
 * - encaixes: as "orelhas" entre peças vizinhas, ao calhas (+1 ou -1):
 *   lado[linha][coluna]  = entre a peça (linha, coluna) e a da direita
 *     (+1: a orelha sai da peça da esquerda para a da direita; -1: ao contrário)
 *   baixo[linha][coluna] = entre a peça (linha, coluna) e a de baixo
 *     (+1: sai da de cima para a de baixo; -1: ao contrário)
 * `antes`: o que saiu antes ({ imagens: ['charco', 'ilha'], zona: 'casa' }):
 * as imagens dos últimos puzzles (a mais recente no fim) e a zona do último.
 * Ver escolherZona.
 */
export function criarPuzzle(escalao, aleatorio = Math.random, antes = {}) {
  const { colunas, linhas } = GRELHAS[escalao] ?? GRELHAS['3-4']
  const zona = escolherZona(aleatorio, antes)
  const pecas = Array.from({ length: colunas * linhas }, (_, i) => ({
    id: i,
    coluna: i % colunas,
    linha: Math.floor(i / colunas),
  }))
  let baralhadas = baralhar(
    pecas.map((p) => p.id),
    aleatorio,
  )
  if (baralhadas.every((id, i) => id === i)) baralhadas = [...baralhadas.slice(1), baralhadas[0]]
  const sinal = () => (aleatorio() < 0.5 ? 1 : -1)
  const encaixes = {
    lado: Array.from({ length: linhas }, () => Array.from({ length: colunas - 1 }, sinal)),
    baixo: Array.from({ length: linhas - 1 }, () => Array.from({ length: colunas }, sinal)),
  }
  return { zona, colunas, linhas, pecas, baralhadas, encaixes }
}

/**
 * Os 4 lados de uma peça: 0 = direito (a borda do puzzle), 1 = com uma
 * orelha para fora, -1 = com um buraco (a orelha da vizinha entra).
 */
export function ladosDaPeca({ colunas, linhas, encaixes }, { coluna, linha }) {
  return {
    cima: linha === 0 ? 0 : -encaixes.baixo[linha - 1][coluna],
    direita: coluna === colunas - 1 ? 0 : encaixes.lado[linha][coluna],
    baixo: linha === linhas - 1 ? 0 : encaixes.baixo[linha][coluna],
    esquerda: coluna === 0 ? 0 : -encaixes.lado[linha][coluna - 1],
  }
}

/** Tamanho das orelhas, em partes do lado mais curto da peça. */
const RAIO = 0.16 // o raio da "cabeça" redonda da orelha
const PESCOCO = 0.09 // metade da largura do "pescoço" (onde a orelha se liga à peça)
/** Quanto a orelha sai para fora da peça, em partes do lado mais curto. */
export const MARGEM_DA_ORELHA = Math.sqrt(RAIO ** 2 - PESCOCO ** 2) + RAIO + 0.01

/**
 * O contorno (um "path" de SVG) de uma peça com `largura` × `altura`,
 * desenhada numa caixa maior (com `margem` à volta, para as orelhas caberem).
 * Percorre os lados no sentido dos ponteiros do relógio: cima, direita,
 * baixo, esquerda. Cada orelha é um círculo quase inteiro (arco grande),
 * ligado à peça por um "pescoço" mais estreito, como nos puzzles a sério.
 */
export function contornoDaPeca(largura, altura, lados, margem) {
  const lado = Math.min(largura, altura)
  const r = RAIO * lado
  const n = PESCOCO * lado
  const f = (v) => Math.round(v * 1000) / 1000
  // Um lado de (x1, y1) a (x2, y2); `tipo` 1 = orelha para fora, -1 = para dentro
  const ladoCom = (x1, y1, x2, y2, tipo) => {
    if (!tipo) return `L ${f(x2)} ${f(y2)}`
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const dx = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1)
    const dy = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1)
    const a = [mx - dx * n, my - dy * n] // o início do pescoço
    const b = [mx + dx * n, my + dy * n] // o fim do pescoço
    // Para fora (sentido dos ponteiros, no ecrã): sweep 1; para dentro: sweep 0
    const sweep = tipo > 0 ? 1 : 0
    return `L ${f(a[0])} ${f(a[1])} A ${f(r)} ${f(r)} 0 1 ${sweep} ${f(b[0])} ${f(b[1])} L ${f(x2)} ${f(y2)}`
  }
  const x0 = margem
  const y0 = margem
  const x1 = margem + largura
  const y1 = margem + altura
  return [
    `M ${f(x0)} ${f(y0)}`,
    ladoCom(x0, y0, x1, y0, lados.cima),
    ladoCom(x1, y0, x1, y1, lados.direita),
    ladoCom(x1, y1, x0, y1, lados.baixo),
    ladoCom(x0, y1, x0, y0, lados.esquerda),
    'Z',
  ].join(' ')
}

/**
 * As medidas do recorte de uma peça (em cqw), para a desenhar com a imagem
 * da ilha de fundo: um tabuleiro `larguraTabuleiro` de largura (16:9) com
 * `colunas` × `linhas` peças; `escala` < 1 = a peça mais pequena (ao lado).
 * Devolve { largura, altura, margem, imagemLargura, imagemAltura, esquerda, cima }:
 * o tamanho da peça (sem as orelhas), a margem à volta (onde cabem as
 * orelhas), o tamanho da imagem inteira e quanto se puxa a imagem (para a
 * esquerda e para cima) para a caixa da peça (com a margem) mostrar o seu bocado.
 */
export function medidasDaPeca({ zona, colunas, linhas }, peca, larguraTabuleiro, escala = 1) {
  const largura = (larguraTabuleiro / colunas) * escala
  const altura = ((larguraTabuleiro * 9) / 16 / linhas) * escala
  const margem = MARGEM_DA_ORELHA * Math.min(largura, altura)
  const imagemLargura = ((larguraTabuleiro * 100) / zona.largura) * escala
  const imagemAltura = (imagemLargura * 9) / 16
  const esquerda = (zona.x / 100) * imagemLargura + peca.coluna * largura - margem
  const cima = (zona.y / 100) * imagemAltura + peca.linha * altura - margem
  return { largura, altura, margem, imagemLargura, imagemAltura, esquerda, cima }
}

/**
 * O estilo (CSS) de uma peça: o tamanho da caixa (a peça com a margem das
 * orelhas à volta), o seu bocado da `imagem` e a máscara com o recorte de
 * puzzle. A caixa fica `margem` para fora da casa: quem a põe numa casa
 * usa left/top = -margem (ver `margem` em medidasDaPeca).
 */
export function estiloDaPeca(puzzle, peca, larguraTabuleiro, imagem, escala = 1) {
  const m = medidasDaPeca(puzzle, peca, larguraTabuleiro, escala)
  const caixaL = m.largura + 2 * m.margem
  const caixaA = m.altura + 2 * m.margem
  const contorno = contornoDaPeca(m.largura, m.altura, ladosDaPeca(puzzle, peca), m.margem)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${caixaL} ${caixaA}"><path d="${contorno}" fill="black"/></svg>`
  const mascara = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  const pos = (v) => `${-v}cqw` // (a imagem é puxada: pode ser para trás ou para a frente)
  return {
    width: `${caixaL}cqw`,
    height: `${caixaA}cqw`,
    backgroundImage: `url("${imagem}")`, // (com aspas: o nome pode ter espaços)
    backgroundSize: `${m.imagemLargura}cqw ${m.imagemAltura}cqw`,
    backgroundPosition: `${pos(m.esquerda)} ${pos(m.cima)}`,
    maskImage: mascara,
    WebkitMaskImage: mascara,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
  }
}

/** A margem das orelhas de uma peça (cqw), para a pôr na casa: left/top = -margem. */
export function margemDaPeca(puzzle, peca, larguraTabuleiro, escala = 1) {
  return medidasDaPeca(puzzle, peca, larguraTabuleiro, escala).margem
}
