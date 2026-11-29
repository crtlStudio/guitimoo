// ============================================================
// Junta as peças (nível 4 da Ilha do Sapo): peças de lego soltas pela
// mesa (tijolos de cor, com pinos em cima). Umas têm uma quantidade
// (desenhos ou cubinhos); as outras têm o número (ou uma conta que dá esse
// número). A criança arrasta cada peça para cima (ou para baixo) do seu par
// e elas encaixam, uma em cima da outra, como os legos.
//
// Os pares são os do "Liga as colunas" (ver ligar.js): os mesmos números,
// desenhos e contas, e a mesma regra de ouro.
//
// Medidas em cqw (1% da largura do palco, que tem 100 × 56,25), a contar do
// canto de cima à esquerda da mesa. Só funções puras, fáceis de testar.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { criarLigacoes, textoDaConta } from './ligar'

/** As cores dos tijolos (como os legos). Ao calhas: a cor não diz qual é o par. */
export const CORES_DOS_TIJOLOS = ['#e5483f', '#2f6fd6', '#f5c32c', '#3fa34d', '#f08b3e', '#9b6ad6']

/** Quantos pares (cada um são 2 peças) em cada faixa etária. */
export const PARES_DO_JUNTAR = { '3-4': 3, '5-6': 4, '7-8': 5 }

/** A mesa onde as peças estão soltas. */
export const MESA = { largura: 86, altura: 46 }

/**
 * O tijolo (sem os pinos): a altura é igual para todos (para encaixarem uns
 * em cima dos outros); a largura muda com o que está dentro (ver
 * larguraDaPeca: esta é a que se usa quando não se sabe). Os pinos saem
 * `pinos` cqw por cima.
 */
export const PECA = { largura: 12.5, altura: 9.5, pinos: 1.4 }

/** Até esta distância (cqw) do sítio certo, a peça encaixa. */
export const DISTANCIA_DE_ENCAIXE = 5

/** O espaço livre à volta de cada peça, no início (cqw). */
const ESPACO_ENTRE_PECAS = 2

/**
 * A largura de um tijolo, à medida do que tem dentro: um número de 1
 * algarismo é estreito, de 2 um bocadinho mais largo; uma conta, conforme o
 * tamanho do texto; uma quantidade, conforme os desenhos (em 1, 2 ou 3 filas).
 */
export function larguraDaPeca(quadrado) {
  if (quadrado.mostra === 'numero') return quadrado.numero >= 10 ? 10.5 : 8
  if (quadrado.mostra === 'conta') return 3 + textoDaConta(quadrado.conta).length * 1.9
  const filas = quadrado.numero <= 3 ? 1 : quadrado.numero <= 8 ? 2 : 3
  const porFila = Math.ceil(quadrado.numero / filas)
  const desenho = ((PECA.altura * 0.78 * 0.86) / filas) * 0.82 // como no ConteudoDoPar
  return Math.max(8, porFila * desenho * 1.15 + 3.5)
}

/**
 * Uma ronda do "Junta as peças". `antes` e `contas` ('nivel', 'nenhuma' ou
 * 'todas'): como no criarLigacoes.
 * Devolve { pecas, pares, ligacoes }: cada peça é { id, par, tipo:
 * 'quantidade' | 'numero', quadrado, cor, largura, x, y } (x, y: o canto de
 * cima à esquerda do tijolo, sem os pinos, na mesa; cor: a do tijolo). O
 * `quadrado` é o do ligar.js (o que se desenha na peça).
 * As peças ficam espalhadas ao calhas, sem se taparem, abaixo de uma faixa
 * livre em cima (assim há sempre lugar para pôr uma peça por cima de
 * qualquer outra); nenhuma começa logo encostada ao seu par.
 */
export function criarJuntar(escalao, aleatorio = Math.random, antes = {}, { contas = 'nivel' } = {}) {
  const pares = PARES_DO_JUNTAR[escalao] ?? PARES_DO_JUNTAR['3-4']
  const ronda = criarLigacoes(escalao, aleatorio, antes, { pares, contas })
  const quadrados = [...ronda.esquerda, ...ronda.direita]
  const cores = baralhar(quadrados.map((_, i) => CORES_DOS_TIJOLOS[i % CORES_DOS_TIJOLOS.length]), aleatorio)
  const pecas = quadrados.map((quadrado, i) => {
    const tipo = quadrado.mostra === 'numero' || quadrado.mostra === 'conta' ? 'numero' : 'quantidade'
    return { id: `${quadrado.par}-${tipo[0]}`, par: quadrado.par, tipo, quadrado, cor: cores[i], largura: larguraDaPeca(quadrado) }
  })

  // Espalha as peças (as mais largas primeiro: são as mais difíceis de arrumar)
  const inicio = PECA.altura + PECA.pinos
  const colocadas = {} // id → { x, y, largura }
  for (const peca of [...pecas].sort((a, b) => b.largura - a.largura)) {
    const outras = Object.values(colocadas)
    const par = pecas.find((o) => o.par === peca.par && o !== peca)
    let sitio = null
    for (let tentativa = 0; tentativa < 400 && !sitio; tentativa++) {
      const candidato = {
        x: aleatorio() * (MESA.largura - peca.largura),
        y: inicio + aleatorio() * (MESA.altura - inicio - PECA.altura),
        largura: peca.largura,
      }
      if (outras.some((o) => seTapam(candidato, o, ESPACO_ENTRE_PECAS))) continue
      if (colocadas[par.id] && estaoAEncaixar(peca, candidato, par, colocadas[par.id], DISTANCIA_DE_ENCAIXE * 2)) continue
      sitio = candidato
    }
    colocadas[peca.id] = sitio ?? lugarLivre({ x: 0, y: inicio, largura: peca.largura }, outras)
  }

  return {
    pares: ronda.pares,
    ligacoes: ronda,
    pecas: pecas.map((peca) => ({ ...peca, x: colocadas[peca.id].x, y: colocadas[peca.id].y })),
  }
}

/** A largura de uma peça num sítio (se o sítio não a tiver, a de omissão). */
const larguraDe = (p) => p.largura ?? PECA.largura

/**
 * Se a peça `a` (no sítio `pa`) e a peça `b` (no sítio `pb`) estão a
 * encaixar (ou quase): uma do número e uma da quantidade, uma mesmo por cima
 * da outra (como os legos), com os meios alinhados. Os sítios têm { x, y,
 * largura }. Não diz se são o par certo (ver `saoPar` no ligar.js).
 */
export function estaoAEncaixar(a, pa, b, pb, distancia = DISTANCIA_DE_ENCAIXE) {
  if (a.tipo === b.tipo) return false
  const dx = pa.x + larguraDe(pa) / 2 - (pb.x + larguraDe(pb) / 2)
  const porCima = Math.hypot(dx, pa.y - (pb.y - PECA.altura))
  const porBaixo = Math.hypot(dx, pa.y - (pb.y + PECA.altura))
  return Math.min(porCima, porBaixo) <= distancia
}

/**
 * Onde ficam as duas peças, encaixadas: a `movida` (largada em `pm`) por cima
 * ou por baixo da `fixa` (que está em `pf`), conforme ficou mais perto, com
 * os meios alinhados; as duas sempre dentro da mesa.
 * Devolve { movida: {x, y, largura}, fixa: {x, y, largura} }.
 */
export function sitiosDoEncaixe(pm, pf) {
  const lm = larguraDe(pm)
  const lf = larguraDe(pf)
  const emCima = pm.y < pf.y
  let topo = emCima ? pf.y - PECA.altura : pf.y // o y do tijolo de cima
  topo = Math.min(MESA.altura - 2 * PECA.altura, Math.max(PECA.pinos, topo))
  // Os meios alinhados; se sair da mesa, as duas chegam-se para dentro
  let xm = pf.x + lf / 2 - lm / 2
  let xf = pf.x
  const esquerda = Math.min(xm, xf)
  const direita = Math.max(xm + lm, xf + lf)
  const empurrar = esquerda < 0 ? -esquerda : direita > MESA.largura ? MESA.largura - direita : 0
  xm += empurrar
  xf += empurrar
  const movida = { x: xm, y: emCima ? topo : topo + PECA.altura, largura: lm }
  const fixa = { x: xf, y: emCima ? topo + PECA.altura : topo, largura: lf }
  return { movida, fixa }
}

/** O espaço que uma peça ocupa na mesa (com os pinos). */
const caixa = (p) => ({ x1: p.x, y1: p.y - PECA.pinos, x2: p.x + larguraDe(p), y2: p.y + PECA.altura })

/** Se as peças nos sítios `a` e `b` ({ x, y, largura }) se tapam (ou ficam a menos de `folga`). */
export function seTapam(a, b, folga = 0.5) {
  const ca = caixa(a)
  const cb = caixa(b)
  return ca.x1 < cb.x2 + folga && cb.x1 < ca.x2 + folga && ca.y1 < cb.y2 + folga && cb.y1 < ca.y2 + folga
}

/**
 * Uma peça nunca fica por cima de outra: se no sítio `p` ({ x, y, largura })
 * tapa alguma das `outras`, devolve o sítio livre mais perto, dentro da mesa
 * (se não houver nenhum, fica em `p`).
 */
export function lugarLivre(p, outras) {
  if (!outras.some((o) => seTapam(p, o))) return p
  const largura = larguraDe(p)
  let melhor = null
  let distancia = Infinity
  for (let y = PECA.pinos; y <= MESA.altura - PECA.altura; y += 0.5) {
    for (let x = 0; x <= MESA.largura - largura; x += 0.5) {
      const d = Math.hypot(x - p.x, y - p.y)
      if (d < distancia && !outras.some((o) => seTapam({ x, y, largura }, o))) {
        melhor = { x, y, largura }
        distancia = d
      }
    }
  }
  return melhor ?? p
}
