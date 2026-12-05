// ============================================================
// As "coreografias" do dedo nas instruções do Português.
//
// Cada demonstração é uma lista de PASSOS (como funcionam: ver
// comum/componentes/demonstracao/passos.js). Aqui o dedo leva uma letra (um cubo).
//
// Os pontos estão em "cqw" da cena: 1cqw = 1% da largura da cena (100 × 63).
// ============================================================

// ---------- 1. Fácil: o balão da letra ----------

/** O balão com a letra (em cima) e a fila de letras para tocar (em baixo). */
export const BALAO = {
  x: 50,
  y: 19,
  letra: 'G',
  palavra: 'GATO',
  emoji: '🐱',
  xDaLetra: 36, // o "G" grande, à esquerda dentro do balão
}
export const LETRAS = {
  letras: ['B', 'G', 'M', 'A'],
  x: [26, 42, 58, 74],
  y: 49,
  certa: 1, // o G
}

/** O dedo aponta para a letra do balão e depois toca na igual, em baixo. */
export const PASSOS_LETRA = [
  { ms: 700, dedo: null, tocada: false, certo: false },
  { ms: 1500, dedo: [BALAO.xDaLetra, BALAO.y + 4] },
  { ms: 900, dedo: [LETRAS.x[LETRAS.certa], LETRAS.y + 3] },
  { ms: 500, toca: 1, tocada: true },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- As palavras parecidas ----------
// As demonstrações usam os cenários do jogo (JogoInicial.jsx: o comboio, as
// bolas de sabão e a grua), por isso os sítios são os do jogo, na cena de 100 × 63.

/** Onde ficam as 4 opções, em baixo: bolas (17cqw), vagões (15cqw) ou paletes (16cqw). */
const X_DAS_OPCOES = [20.9, 40.3, 59.7, 79.1]
const X_DOS_VAGOES = [23.9, 41.3, 58.7, 76.1] // os vagões são mais pequenos (15cqw)
const X_DAS_PALETES = [21.5, 40.5, 59.5, 78.5]

/** Letra inicial: SOL na locomotiva; o dedo aponta para o S vermelho e toca no vagão do SAPO. */
export const INICIAL = {
  ronda: { tipo: 'inicio', alvo: 'SOL', certa: 'SAPO', opcoes: ['GATO', 'SAPO', 'BOLA', 'FADA'] },
  vermelho: [10, 29],
  opcao: [X_DOS_VAGOES[1], 53.5],
}

/** Letra final: CASA; o dedo aponta para o "a" vermelho e toca na bola da FADA. */
export const FIM = {
  ronda: { tipo: 'fim', alvo: 'CASA', certa: 'FADA', opcoes: ['SOL', 'PATO', 'FADA', 'NUVEM'] },
  vermelho: [41, 30],
  opcao: [X_DAS_OPCOES[2], 53],
}

/** Rimas: GATO no contentor; o dedo aponta para o "ato" vermelho e toca na palete do SAPATO. */
export const RIMA = {
  ronda: { tipo: 'rima', alvo: 'GATO', certa: 'SAPATO', opcoes: ['SOL', 'SAPATO', 'BOLA', 'FADA'] },
  vermelho: [22, 32.5],
  opcao: [X_DAS_PALETES[1], 47],
}

/** O dedo aponta para a parte vermelha e depois toca na parecida, em baixo. */
const passosDasParecidas = (exemplo) => [
  { ms: 1200, dedo: null, tocada: false, certo: false },
  { ms: 1500, dedo: exemplo.vermelho },
  { ms: 900, dedo: exemplo.opcao },
  { ms: 500, toca: 1, tocada: true },
  { ms: 3000, dedo: null, certo: true }, // o tempo da grua levar a palete
]

export const PASSOS_INICIAL = passosDasParecidas(INICIAL)
export const PASSOS_FIM = passosDasParecidas(FIM)
export const PASSOS_RIMA = passosDasParecidas(RIMA)

// ---------- O puzzle da palavra ----------

/** GA_O: o dedo afasta a peça S, descobre o T que está por baixo e leva-o ao lugar. */
export const FALHAS = {
  palavra: 'GATO',
  emoji: '🐱',
  falta: 2,
  xDosLugares: [29, 42, 55, 68],
  yDosLugares: 27,
  T: [47, 51],
  S: [50, 49],
  sLonge: [79, 51],
  outras: [{ letra: 'M', x: 20, y: 51 }],
}

/** `afastada`: o S já saiu de cima do T; `posta`: o T já está na palavra; `pegou`: a peça na mão. */
export const PASSOS_FALHAS = [
  { ms: 900, dedo: null, afastada: false, posta: false, certo: false, pegou: null },
  { ms: 800, dedo: FALHAS.S },
  { ms: 400, toca: 1, pegou: 'S' },
  { ms: 900, dedo: FALHAS.sLonge, afastada: true },
  { ms: 300, pegou: null },
  { ms: 800, dedo: FALHAS.T },
  { ms: 400, toca: 1, pegou: 'T' },
  { ms: 900, dedo: [FALHAS.xDosLugares[FALHAS.falta], FALHAS.yDosLugares], posta: true },
  { ms: 300, pegou: null },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Conta as sílabas ----------

/** GA-TO: o dedo toca no 2. */
export const SILABAS = { silabas: ['GA', 'TO'], opcoes: [1, 2, 3], x: [32, 50, 68], y: 53 }

export const PASSOS_SILABAS = [
  { ms: 1400, dedo: null, certo: false },
  { ms: 900, dedo: [SILABAS.x[1], SILABAS.y + 3] },
  { ms: 600, toca: 1, certo: true },
  { ms: 2200, dedo: null },
]

/** O 2.º desafio (Difícil): o dedo leva cada letra de GATO para a caixa da sua sílaba. */
export const FORMAR = {
  letras: ['G', 'A', 'T', 'O'],
  xDasLetras: [32, 44, 56, 68],
  yDasLetras: 23.5,
  xNasCaixas: [24, 36, 64, 76],
  xDasCaixas: [30, 70],
  yDasCaixas: 52,
}

/** `postas`: quantas letras já estão nas caixas; `pegou`: a que o dedo leva (ou null). */
export const PASSOS_FORMAR = [
  { ms: 1000, dedo: null, postas: 0, pegou: null, certo: false },
  ...FORMAR.letras.flatMap((_, i) => [
    { ms: 700, dedo: [FORMAR.xDasLetras[i], FORMAR.yDasLetras] },
    { ms: 300, toca: 1, pegou: i },
    { ms: 800, dedo: [FORMAR.xNasCaixas[i], FORMAR.yDasCaixas], postas: i + 1 },
    { ms: 250, pegou: null },
  ]),
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Completa a frase ----------

/** A vaca dá ____: o dedo toca em "leite". */
export const FRASE = { antes: 'A vaca dá', falta: 'leite', opcoes: ['sumo', 'leite', 'gelado'], x: [20, 49, 79], y: 49 }

export const PASSOS_FRASE = [
  { ms: 1400, dedo: null, posta: false, certo: false },
  { ms: 900, dedo: [FRASE.x[1], FRASE.y + 2] },
  { ms: 900, toca: 1, posta: true },
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Ordena a frase ----------

/** O gato dorme.: o dedo toca nas placas pela ordem; cada uma vai para o seu espaço. */
export const ORDEM = {
  palavras: ['O', 'gato', 'dorme.'],
  xDosEspacos: [22, 50, 78],
  yDosEspacos: 27,
  xDasPlacas: [50, 78, 22],
  yDasPlacas: 51,
}

/** `postas`: quantas placas já estão na caixa. */
export const PASSOS_ORDEM = [
  { ms: 1200, dedo: null, postas: 0, certo: false },
  ...ORDEM.palavras.flatMap((_, i) => [
    { ms: 800, dedo: [ORDEM.xDasPlacas[i], ORDEM.yDasPlacas + 2] },
    { ms: 900, toca: 1, postas: i + 1 },
  ]),
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Plural ou singular ----------

/** 1 MORANGO → 2 ____: o dedo toca em MORANGOS. */
export const PLURAL = {
  dado: 'MORANGO',
  certa: 'MORANGOS',
  opcoes: ['MORANGO', 'MORANGOS', 'MORANGOES'],
  x: [18, 50, 82],
  y: 53,
}

export const PASSOS_PLURAL = [
  { ms: 1400, dedo: null, certo: false },
  { ms: 900, dedo: [PLURAL.x[1], PLURAL.y + 2] },
  { ms: 900, toca: 1, certo: true },
  { ms: 2200, dedo: null },
]

/** O masculino e feminino: ♂ HOMEM → ♀ ____. Onde o dedo aponta: cada sinal e a sua pessoa. */
export const GENERO = {
  ...PLURAL,
  dado: 'HOMEM',
  certa: 'MULHER',
  opcoes: ['HOMEM', 'MULHER', 'HOMENA'],
  aponta: [[20, 23], [33, 23], [66, 23], [79, 23]],
}

/** Primeiro aponta para ♂ e o homem, ♀ e a mulher; depois joga-se como no plural. */
export const PASSOS_GENERO = [
  { ms: 1000, dedo: null, certo: false },
  ...GENERO.aponta.flatMap((dedo) => [
    { ms: 700, dedo },
    { ms: 700, toca: 1 },
  ]),
  ...PASSOS_PLURAL.slice(1),
]

/** A variante (Difícil): GATO e GATOS escritos; o dedo leva os desenhos ao quadrado certo. */
export const DESENHOS = { palavra: 'GATO', plural: 'GATOS', feminino: 'GATA', xDosQuadrados: [27, 73], yDosQuadrados: 24, xSoltos: [73, 27], ySoltos: 54 }

/** `postos`: quantos desenhos já estão no quadrado. */
export const PASSOS_DESENHOS = [
  { ms: 1200, dedo: null, postos: 0, certo: false },
  ...[0, 1].flatMap((i) => [
    { ms: 800, dedo: [DESENHOS.xSoltos[i], DESENHOS.ySoltos] },
    { ms: 300, toca: 1 },
    { ms: 1000, dedo: [DESENHOS.xDosQuadrados[i], DESENHOS.yDosQuadrados], postos: i + 1 },
  ]),
  { ms: 2200, dedo: null, certo: true },
]

// ---------- Palavras cruzadas ----------

/** SOL deitado e LUA de pé, com o L nos dois: o dedo leva cada letra do abecedário ao seu quadrado. */
export const CRUZADAS = {
  casas: [
    { letra: 'S', x: 40, y: 33 },
    { letra: 'O', x: 50, y: 33 },
    { letra: 'L', x: 60, y: 33 },
    { letra: 'U', x: 60, y: 43 },
    { letra: 'A', x: 60, y: 53 },
  ],
  /** Onde está a letra no abecedário (2 filas de 13). */
  sitio: (i) => [8 + (i % 13) * 7, i < 13 ? 5 : 13.5],
}

export const PASSOS_CRUZADAS = [
  { ms: 1200, dedo: null, postas: 0, certo: false },
  ...CRUZADAS.casas.flatMap(({ letra, x, y }, i) => [
    { ms: 700, dedo: CRUZADAS.sitio(letra.charCodeAt(0) - 65) },
    { ms: 300, toca: 1, leva: letra },
    { ms: 800, dedo: [x, y] },
    { ms: 300, leva: null, postas: i + 1 },
  ]),
  { ms: 2200, dedo: null, certo: true },
]

// ---------- 2. Médio e Difícil: a sopa de letras ----------

/** A grelha fica à esquerda: canto de cima em (5, 6), com 52cqw de lado. */
const GRELHA = { x: 5, y: 6, lado: 52 }

/** O centro da célula [linha, coluna] (em cqw da cena). */
export function centroDaCelula(sopa, [linha, coluna]) {
  const celula = GRELHA.lado / sopa.letras.length
  return [GRELHA.x + (coluna + 0.5) * celula, GRELHA.y + (linha + 0.5) * celula]
}

/** Médio: uma palavra (GATO, na horizontal) numa grelha 4 × 4. */
export const SOPA_MEDIO = {
  grelha: GRELHA,
  letras: ['LEBU', 'GATO', 'RMIS', 'PUNE'],
  palavras: [
    {
      palavra: 'GATO',
      emoji: '🐱',
      celulas: [
        [1, 0],
        [1, 1],
        [1, 2],
        [1, 3],
      ],
    },
  ],
}

/** Difícil: duas palavras em direções diferentes (GATO →, SOL ↓) numa grelha 5 × 5. */
export const SOPA_DIFICIL = {
  grelha: GRELHA,
  letras: ['SBUER', 'OGATO', 'LMINP', 'FERUA', 'CANIV'],
  palavras: [
    {
      palavra: 'GATO',
      emoji: '🐱',
      celulas: [
        [1, 1],
        [1, 2],
        [1, 3],
        [1, 4],
      ],
    },
    {
      palavra: 'SOL',
      emoji: '☀️',
      celulas: [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
    },
  ],
}

/**
 * O dedo pousa na primeira letra da palavra `n` e arrasta até à última:
 * cada letra fica amarela quando o dedo lá chega; no fim, a palavra fica
 * encontrada (com a sua cor).
 */
function arrastarPalavra(sopa, n, jaEncontradas) {
  const { celulas } = sopa.palavras[n]
  const ponto = (i) => centroDaCelula(sopa, celulas[i])
  return [
    { ms: 800, dedo: ponto(0) },
    { ms: 350, toca: 1, marcadas: celulas.slice(0, 1) },
    // Cada passo: vai para a letra seguinte e marca a que acabou de deixar
    ...celulas.slice(1).map((_, i) => ({ ms: 600, dedo: ponto(i + 1), marcadas: celulas.slice(0, i + 1) })),
    { ms: 400, marcadas: celulas },
    { ms: 500, marcadas: [], encontradas: [...jaEncontradas, n] },
  ]
}

/** Os passos de uma sopa: encontra as palavras todas, uma a seguir à outra. */
function passosDaSopa(sopa) {
  return [
    { ms: 700, dedo: null, marcadas: [], encontradas: [], certo: false },
    ...sopa.palavras.flatMap((_, n) => arrastarPalavra(sopa, n, sopa.palavras.slice(0, n).map((__, k) => k))),
    { ms: 2200, dedo: null, certo: true },
  ]
}

export const PASSOS_SOPA_MEDIO = passosDaSopa(SOPA_MEDIO)
export const PASSOS_SOPA_DIFICIL = passosDaSopa(SOPA_DIFICIL)

// ---------- 3. A caixa das palavras ----------

/**
 * A caixa com o cartão do PATO e os 4 lugares; por baixo, fora da caixa,
 * os cubos baralhados (no Difícil há 2 a mais: L e E).
 */
export const CAIXA = {
  palavra: 'PATO',
  emoji: '🦆',
  cartao: [50, 15], // o centro do cartão
  xDosLugares: [35, 45, 55, 65],
  yDosLugares: 33,
  yDosCubos: 53,
}

const CUBOS_4 = ['O', 'P', 'T', 'A']
const CUBOS_6 = ['O', 'L', 'P', 'T', 'E', 'A']

/** Os cubos lá fora, centrados, 14cqw uns dos outros: [{ letra, x }]. */
export function cubosDaCaixa(escalao) {
  const letras = escalao === '7-8' ? CUBOS_6 : CUBOS_4
  const primeiro = 50 - ((letras.length - 1) * 14) / 2
  return letras.map((letra, i) => ({ letra, x: primeiro + i * 14 }))
}

/**
 * O dedo leva P e A arrastando, depois só TOCA no T (que salta sozinho para
 * o primeiro lugar vazio) e por fim arrasta o O.
 * - lugarDe: { letra: lugar } das letras que já estão na caixa
 * - arrastadas: as letras que o dedo levou (aparecem no lugar sem voar)
 */
export function passosDaCaixa(escalao) {
  const cubos = cubosDaCaixa(escalao)
  const xDe = (letra) => cubos.find((c) => c.letra === letra).x
  const naCaixa = {}
  const arrastadas = []
  const passos = [{ ms: 700, dedo: null, lugarDe: {}, arrastadas: [], naMao: null, certo: false }]

  ;['P', 'A', 'T', 'O'].forEach((letra, lugar) => {
    passos.push({ ms: 800, dedo: [xDe(letra), CAIXA.yDosCubos + 2] })
    if (letra === 'T') {
      // Tocar: o cubo voa sozinho para o lugar
      naCaixa[letra] = lugar
      passos.push({ ms: 900, toca: 1, lugarDe: { ...naCaixa } })
      return
    }
    arrastadas.push(letra)
    passos.push({ ms: 400, toca: 1, leva: letra, naMao: letra, arrastadas: [...arrastadas] })
    passos.push({ ms: 900, dedo: [CAIXA.xDosLugares[lugar], CAIXA.yDosLugares + 1] })
    naCaixa[letra] = lugar
    passos.push({ ms: 450, leva: null, naMao: null, lugarDe: { ...naCaixa } })
  })

  passos.push({ ms: 2200, dedo: null, certo: true })
  return passos
}
