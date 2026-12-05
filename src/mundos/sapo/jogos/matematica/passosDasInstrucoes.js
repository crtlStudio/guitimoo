// ============================================================
// As "coreografias" do dedo nas instruções da Matemática.
//
// Cada demonstração é uma lista de PASSOS (como funcionam: ver
// comum/componentes/demonstracao/passos.js). Aqui o dedo leva 'azul', 'verde', ...
// (um cubinho) ou um número (um cartão).
//
// Os pontos estão em "cqw" da cena: 1cqw = 1% da largura da cena.
// Na balança a cena é o "mundo" do jogo a sério (100 × 56.25, ver medidas.js).
// ============================================================

// ---------- 1. Balança ----------

/** Centro dos pratos, um pouco acima (onde o dedo larga os cubinhos). */
const PRATO_ESQUERDO = [28, 27]
/** Os cubinhos no chão, à frente da balança (centro da base, em cqw). */
export const CHAO_34 = [
  { id: 'c1', cor: 'verde', x: 38, y: 52 },
  { id: 'c2', cor: 'verde', x: 47, y: 53 },
  { id: 'c3', cor: 'verde', x: 56, y: 52 },
  { id: 'c4', cor: 'verde', x: 65, y: 53 },
]
export const CHAO_CONTAS = [
  { id: 'a1', cor: 'azul', x: 34, y: 52 },
  { id: 'a2', cor: 'azul', x: 42, y: 53 },
  { id: 'a3', cor: 'azul', x: 50, y: 52 },
  { id: 'v1', cor: 'verde', x: 60, y: 53 },
  { id: 'v2', cor: 'verde', x: 68, y: 52 },
]

/** O dedo agarra um cubinho do chão e larga-o no prato esquerdo. */
function levarParaOPrato(chao, id, chaoDepois, pratoDepois) {
  const cubo = chao.find((c) => c.id === id)
  const ponto = [cubo.x, cubo.y - 2.5]
  return [
    { ms: 750, dedo: ponto },
    { ms: 400, toca: 1, leva: cubo.cor, chao: chaoDepois },
    { ms: 900, dedo: PRATO_ESQUERDO },
    { ms: 450, leva: null, prato: pratoDepois },
  ]
}

/** 3–4: o 3 está no prato direito; o dedo põe 3 cubinhos verdes no esquerdo. */
export const PASSOS_34 = [
  { ms: 700, dedo: null, chao: ['c1', 'c2', 'c3', 'c4'], prato: [], certo: false },
  ...levarParaOPrato(CHAO_34, 'c4', ['c1', 'c2', 'c3'], ['verde']),
  ...levarParaOPrato(CHAO_34, 'c3', ['c1', 'c2'], ['verde', 'verde']),
  ...levarParaOPrato(CHAO_34, 'c2', ['c1'], ['verde', 'verde', 'verde']),
  { ms: 2200, dedo: null, certo: true },
]

/**
 * Onde estão as coisas da linha de cima, nas contas (cqw do mundo).
 * Só se vê do x 16 ao 84 do mundo (ver .mundo no CSS).
 */
const Y_DA_CONTA = 19
export const CONTAS = {
  cartao: { de: 18, ate: 46, y: Y_DA_CONTA }, // o fundo do cartão da conta
  // Cada parte da conta, no seu sítio: 2 + 1 = ?
  partes: [
    { texto: '2', cor: 'azul', x: 22 },
    { texto: '+', x: 27 },
    { texto: '1', cor: 'verde', x: 32 },
    { texto: '=', x: 37 },
    { texto: '?', cor: 'resultado', x: 42 },
  ],
  azul: [22, Y_DA_CONTA], // o "2" da conta
  verde: [32, Y_DA_CONTA], // o "1"
  jaEsta: [52, Y_DA_CONTA], // o botão ✓
  opcoes: [
    { numero: 2, x: 61, y: Y_DA_CONTA },
    { numero: 3, x: 69, y: Y_DA_CONTA },
    { numero: 4, x: 77, y: Y_DA_CONTA },
  ],
}

/**
 * 5–6 e 7–8: a conta 2 + 1. O dedo toca 2 vezes no 2 (azul) e leva 2
 * cubinhos azuis; toca 2 vezes no 1 (verde) e leva 1 verde; carrega no ✓;
 * escolhe o 3, que vai para o prato direito e a balança fica direita.
 */
export const PASSOS_CONTAS = [
  { ms: 700, dedo: null, chao: CHAO_CONTAS.map((c) => c.id), prato: [], fase: 'montar', direita: null, certo: false },
  { ms: 750, dedo: CONTAS.azul },
  { ms: 900, toca: 2 },
  ...levarParaOPrato(CHAO_CONTAS, 'a1', ['a2', 'a3', 'v1', 'v2'], ['azul']),
  ...levarParaOPrato(CHAO_CONTAS, 'a2', ['a3', 'v1', 'v2'], ['azul', 'azul']),
  { ms: 900, dedo: CONTAS.verde },
  { ms: 900, toca: 2 },
  ...levarParaOPrato(CHAO_CONTAS, 'v1', ['a3', 'v2'], ['azul', 'azul', 'verde']),
  { ms: 900, dedo: CONTAS.jaEsta },
  { ms: 600, toca: 1, fase: 'escolher' },
  { ms: 900, dedo: [CONTAS.opcoes[1].x, CONTAS.opcoes[1].y] },
  { ms: 600, toca: 1, direita: 3, fase: 'certo' },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- 2. Lógica ----------

/** A fila (azul, verde, azul, verde, ?) e os cubinhos para escolher (cqw da cena). */
export const LOGICA = {
  fila: ['azul', 'verde', 'azul', 'verde', null],
  xDaFila: [14, 30, 46, 62, 80],
  yDaFila: 20,
  opcoes: [
    { cor: 'verde', x: 30 },
    { cor: 'azul', x: 52 },
    { cor: 'laranja', x: 74 },
  ],
  yDasOpcoes: 49,
}

/** O dedo passa pela fila, agarra o azul e larga-o no "?". */
export const PASSOS_LOGICA = [
  { ms: 600, dedo: null, apanhado: false, cheio: false, certo: false },
  { ms: 800, dedo: [LOGICA.xDaFila[0], LOGICA.yDaFila + 6] },
  { ms: 1300, dedo: [LOGICA.xDaFila[3], LOGICA.yDaFila + 6] },
  { ms: 800, dedo: [LOGICA.opcoes[1].x, LOGICA.yDasOpcoes + 2] },
  { ms: 400, toca: 1, leva: 'azul', apanhado: true },
  { ms: 1000, dedo: [LOGICA.xDaFila[4], LOGICA.yDaFila + 2] },
  { ms: 450, leva: null, cheio: true },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- 3. Quantidades ----------

/** As duas linhas do quadro e o que há em baixo (cqw da cena). */
export const QUANTIDADES = {
  y: [14, 34], // o centro de cada linha
  caixaDoNumero: 70, // o centro da caixa da direita
  cartoes: [
    { numero: 2, x: 40 },
    { numero: 3, x: 56 },
    { numero: 4, x: 72 },
  ],
  monte: 56, // onde está o monte de cubinhos azuis
  yDeBaixo: 52,
}

/**
 * 1.ª linha: o dedo leva o cartão "3" para o lado dos 3 cubinhos.
 * 2.ª linha: leva 2 cubinhos do monte para a caixa do "2".
 */
export const PASSOS_QUANTIDADES = [
  { ms: 600, dedo: null, linha1: false, cartaoLevado: false, naCaixa: 0, certo: false },
  { ms: 800, dedo: [QUANTIDADES.cartoes[1].x, QUANTIDADES.yDeBaixo] },
  { ms: 400, toca: 1, leva: 3, cartaoLevado: true },
  { ms: 1000, dedo: [QUANTIDADES.caixaDoNumero, QUANTIDADES.y[0]] },
  { ms: 700, leva: null, linha1: true },
  { ms: 800, dedo: [QUANTIDADES.monte, QUANTIDADES.yDeBaixo] },
  { ms: 400, toca: 1, leva: 'azul' },
  { ms: 900, dedo: [QUANTIDADES.caixaDoNumero, QUANTIDADES.y[1]] },
  { ms: 400, leva: null, naCaixa: 1 },
  { ms: 750, dedo: [QUANTIDADES.monte, QUANTIDADES.yDeBaixo] },
  { ms: 400, toca: 1, leva: 'azul' },
  { ms: 900, dedo: [QUANTIDADES.caixaDoNumero, QUANTIDADES.y[1]] },
  { ms: 400, leva: null, naCaixa: 2 },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- 4. Cartão das contas (só na Ilha do Sapo) ----------

/** O cartão "2 + 1 = __" em cima e os 4 números por baixo (cqw da cena). */
export const CARTAO = {
  y: 16, // o centro do cartão
  vazio: 75, // o centro do espaço vazio, no cartão
  opcoes: [
    { numero: 4, x: 20 },
    { numero: 3, x: 40 },
    { numero: 1, x: 60 },
    { numero: 5, x: 80 },
  ],
  yDasOpcoes: 44,
}

/** O dedo passa pela conta, toca no 3 e o 3 voa para o espaço vazio. */
export const PASSOS_CARTAO = [
  { ms: 600, dedo: null, escolhido: false, certo: false },
  { ms: 900, dedo: [30, CARTAO.y + 5] },
  { ms: 900, dedo: [CARTAO.vazio, CARTAO.y + 5] },
  { ms: 800, dedo: [CARTAO.opcoes[1].x, CARTAO.yDasOpcoes + 3] },
  { ms: 500, toca: 1, escolhido: true },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- 5. Casinha dos números (só na Ilha do Sapo) ----------

/** A casinha 10 = 6 + __ em cima e os 4 números por baixo (cqw da cena). */
export const CASINHA = {
  todo: { x: 50, y: 11, numero: 10 },
  esquerda: { x: 28, y: 30, numero: 6 },
  direita: { x: 72, y: 30 }, // o círculo vazio (a resposta é 4)
  opcoes: [
    { numero: 3, x: 20 },
    { numero: 5, x: 40 },
    { numero: 4, x: 60 },
    { numero: 6, x: 80 },
  ],
  yDasOpcoes: 51,
}

/** O dedo passa pelo 10 e pelo 6, toca no 4 e o 4 vai para o círculo vazio. */
export const PASSOS_CASINHA = [
  { ms: 600, dedo: null, escolhido: false, certo: false },
  { ms: 900, dedo: [CASINHA.todo.x, CASINHA.todo.y + 4] },
  { ms: 900, dedo: [CASINHA.esquerda.x, CASINHA.esquerda.y + 4] },
  { ms: 800, dedo: [CASINHA.opcoes[2].x, CASINHA.yDasOpcoes + 3] },
  { ms: 500, toca: 1, escolhido: true },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Ordenar os números (nível 2 da Ilha) ----------

/** Uma fila de 5 casas no tabuleiro e, por baixo, as fichas baralhadas (cqw da cena). */
export const ORDENAR = {
  xDasCasas: [26, 38, 50, 62, 74],
  yDasCasas: 16,
  // O 1 já vem posto no tabuleiro (como no jogo)
  fichas: [
    { numero: 3, x: 32 },
    { numero: 5, x: 44 },
    { numero: 2, x: 56 },
    { numero: 4, x: 68 },
  ],
  yDasFichas: 44,
}

/** O sítio da ficha com o número `n`. */
const fichaDoOrdenar = (n) => {
  const ficha = ORDENAR.fichas.find((f) => f.numero === n)
  return [ficha.x, ORDENAR.yDasFichas + 2]
}

/** O 1 já está posto; o dedo toca no 2, no 3 e no 4: cada um voa para a casa seguinte. */
export const PASSOS_ORDENAR = [
  { ms: 600, dedo: null, postos: 1, certo: false },
  { ms: 900, dedo: fichaDoOrdenar(2) },
  { ms: 500, toca: 1, postos: 2 },
  { ms: 800, dedo: fichaDoOrdenar(3), toca: 0 },
  { ms: 500, toca: 1, postos: 3 },
  { ms: 800, dedo: fichaDoOrdenar(4), toca: 0 },
  { ms: 500, toca: 1, postos: 4 },
  { ms: 2000, dedo: null, certo: true },
]

// ---------- O Puzzle (nível 2 da Ilha) ----------

/**
 * Um puzzle de 4 peças (a casa da ilha): o tabuleiro à esquerda e as peças
 * à direita (cqw da cena). `levar` é a peça que o dedo leva (a de cima à esquerda).
 */
export const PUZZLE = {
  puzzle: {
    zona: { nome: 'casa', x: 42, y: 4, largura: 34 },
    colunas: 2,
    linhas: 2,
    pecas: [
      { id: 0, coluna: 0, linha: 0 },
      { id: 1, coluna: 1, linha: 0 },
      { id: 2, coluna: 0, linha: 1 },
      { id: 3, coluna: 1, linha: 1 },
    ],
    // As orelhas entre as peças (ver criarPuzzle em regras/puzzle.js)
    encaixes: { lado: [[1], [-1]], baixo: [[-1, 1]] },
  },
  tabuleiro: { x: 6, y: 14, largura: 44 },
  // As peças soltas: o id e o centro (pela ordem em que aparecem)
  soltas: [
    { id: 3, x: 64, y: 22 },
    { id: 0, x: 84, y: 22 },
    { id: 2, x: 64, y: 42 },
    { id: 1, x: 84, y: 42 },
  ],
  escalaSolta: 0.75,
}

/** O centro do lugar da peça 0 (em cima à esquerda) no tabuleiro. */
const lugarDaPeca0 = [
  PUZZLE.tabuleiro.x + PUZZLE.tabuleiro.largura / 4,
  PUZZLE.tabuleiro.y + (PUZZLE.tabuleiro.largura * 9) / 16 / 4,
]

/** O dedo passa pelo tabuleiro, agarra a peça de cima à esquerda e põe-na no lugar dela. */
export const PASSOS_PUZZLE = [
  { ms: 600, dedo: null, apanhado: false, posta: false, certo: false },
  { ms: 900, dedo: lugarDaPeca0 },
  { ms: 900, dedo: [PUZZLE.soltas[1].x, PUZZLE.soltas[1].y + 2] },
  { ms: 400, toca: 1, leva: 'peca', apanhado: true },
  { ms: 1100, dedo: [lugarDaPeca0[0], lugarDaPeca0[1] + 2], toca: 0 },
  { ms: 450, leva: null, posta: true },
  { ms: 2000, dedo: null, certo: true },
]

// ---------- Encontra os números (nível 3 da Ilha) ----------

/**
 * Um quadro de 3 × 2 pedaços (a casa da ilha), com cortes largos; o 3 está
 * escondido POR TRÁS dos pedaços, no cruzamento dos cortes (só espreita);
 * à direita, o número a encontrar (cqw da cena).
 */
const QUADRO_ENCONTRAR = { x: 5, y: 9, largura: 64, corte: 3.4 }
const PEDACO_ENCONTRAR = {
  largura: (QUADRO_ENCONTRAR.largura - 2 * QUADRO_ENCONTRAR.corte) / 3,
  altura: ((QUADRO_ENCONTRAR.largura * 9) / 16 - QUADRO_ENCONTRAR.corte) / 2,
}
export const ENCONTRAR = {
  zona: { nome: 'casa', imagem: 'ilha', x: 42, y: 4, largura: 34 },
  quadro: QUADRO_ENCONTRAR,
  pedaco: PEDACO_ENCONTRAR,
  colunas: 3,
  linhas: 2,
  // O 3: no cruzamento do 2.º corte vertical com o corte horizontal
  escondido: {
    numero: 3,
    x: QUADRO_ENCONTRAR.x + 2 * PEDACO_ENCONTRAR.largura + 1.5 * QUADRO_ENCONTRAR.corte,
    y: QUADRO_ENCONTRAR.y + PEDACO_ENCONTRAR.altura + QUADRO_ENCONTRAR.corte / 2,
    tamanho: 8,
  },
  ficha: { x: 85, y: 26 },
}

/** O centro de um pedaço do quadro da demonstração. */
const centroDoPedaco = (pedaco) => {
  const { quadro, pedaco: p, colunas } = ENCONTRAR
  return [
    quadro.x + (pedaco % colunas) * (p.largura + quadro.corte) + p.largura / 2,
    quadro.y + Math.floor(pedaco / colunas) * (p.altura + quadro.corte) + p.altura / 2,
  ]
}

/** O dedo olha para o número a encontrar, procura entre os pedaços e toca no 3 que espreita. */
export const PASSOS_ENCONTRAR = [
  { ms: 600, dedo: null, achado: false, certo: false },
  { ms: 900, dedo: [ENCONTRAR.ficha.x, ENCONTRAR.ficha.y + 4] },
  { ms: 800, dedo: centroDoPedaco(0) },
  { ms: 800, dedo: centroDoPedaco(4) },
  { ms: 900, dedo: [ENCONTRAR.escondido.x, ENCONTRAR.escondido.y + 2] },
  { ms: 500, toca: 1, achado: true },
  { ms: 2000, dedo: null, certo: true },
]

// ---------- Liga as colunas (nível 4 da Ilha) ----------

/**
 * Duas colunas de 2 quadrados (cqw da cena): à esquerda o 3 e 2 maçãs, à
 * direita o 2 e 3 flores. `pontas`: onde as linhas se prendem (o lado de
 * dentro de cada quadrado).
 */
export const LIGAR = {
  coluna: { esquerda: 20, direita: 58, largura: 22 },
  quadrado: { y: [12, 30], altura: 18 },
  esquerda: [{ numero: 3 }, { desenho: 'maca', quantos: 2 }],
  direita: [{ numero: 2 }, { desenho: 'flor', quantos: 3 }],
  linhas: [
    { de: [42, 21], para: [58, 39] }, // o 3 → as 3 flores
    { de: [42, 39], para: [58, 21] }, // as 2 maçãs → o 2
  ],
}

/** O dedo arrasta do 3 até às 3 flores (a linha vai atrás dele), e depois das 2 maçãs até ao 2. */
export const PASSOS_LIGAR = [
  { ms: 600, dedo: null, puxa: null, ligadas: 0, certo: false },
  { ms: 900, dedo: [42, 23] },
  { ms: 350, toca: 1, puxa: 0 },
  { ms: 1000, dedo: [58, 41] },
  { ms: 450, puxa: null, ligadas: 1 },
  { ms: 900, dedo: [42, 41] },
  { ms: 350, toca: 1, puxa: 1 },
  { ms: 1000, dedo: [58, 23] },
  { ms: 450, puxa: null, ligadas: 2 },
  { ms: 1800, dedo: null, certo: true },
]

// ---------- Junta as peças (nível 4 da Ilha) ----------

/**
 * Três peças de lego soltas (cqw da cena; x, y = o canto de cima à esquerda
 * do tijolo, sem os pinos): a das 3 flores, o 3 e o 5. O 3 encaixa por cima
 * das flores.
 */
export const JUNTAR = {
  peca: { largura: 18, altura: 14, pinos: 2 },
  flores: { x: 14, y: 36, quantos: 3, desenho: 'flor', cor: '#2f6fd6' },
  tres: { x: 62, y: 12, numero: 3, cor: '#f5c32c' },
  cinco: { x: 64, y: 40, numero: 5, cor: '#e5483f' },
  encaixe: { x: 14, y: 22 }, // onde o 3 fica, encaixado por cima das flores
}

/** O dedo agarra o 3 e leva-o para cima das 3 flores: encaixa. */
export const PASSOS_JUNTAR = [
  { ms: 600, dedo: null, leva: false, junto: false, certo: false },
  { ms: 900, dedo: [71, 21] },
  { ms: 350, toca: 1, leva: true },
  { ms: 1100, dedo: [23, 31] },
  { ms: 400, leva: false, junto: true },
  { ms: 1800, dedo: null, certo: true },
]
