// ============================================================
// A forma de peça de puzzle: cada linha entre duas partes tem um encaixe
// (uma bola com pescoço) para um dos lados. A parte desse lado fica com a
// bola; a do outro, com o buraco.
//
// As contas fazem-se em "unidades" do tabuleiro (10 × 13, a proporção dele).
// Cada parte fica com:
// - caixa: o retângulo da parte com uma margem para as bolas (em frações do
//   tabuleiro, de 0 a 1; pode sair um pouco dele)
// - caminho: o contorno, para um SVG com clipPathUnits="objectBoundingBox"
//   (de 0 a 1 dentro da caixa)
// ============================================================

export const UNIDADES = { largura: 10, altura: 13 }

/** O encaixe, em unidades: meia largura do pescoço, raio da bola e quanto sai. */
const ENCAIXE = { pescoco: 0.4, raio: 0.65, sai: 1.3 }

/** A margem à volta de cada parte, para caber a bola (unidades). */
export const MARGEM = 1.4

const PERTO = 1e-9
const iguais = (a, b) => Math.abs(a - b) < PERTO

/**
 * Os encaixes das linhas entre as partes: [{ eixo, linha, centro, sinal }].
 * - eixo 'h' (linha horizontal, em y = linha) ou 'v' (vertical, em x = linha)
 * - centro: o meio do bocado de linha (frações do tabuleiro)
 * - sinal: +1 = a bola vai para baixo (h) ou para a direita (v); -1 ao contrário
 */
export function encaixesDe(partes, aleatorio = Math.random) {
  const sinal = () => (aleatorio() < 0.5 ? -1 : 1)
  // Linhas verticais: o lado direito de cada parte que não está na borda
  const verticais = partes
    .filter((p) => p.x + p.l < 1 - PERTO)
    .map((p) => ({ eixo: 'v', linha: p.x + p.l, centro: p.y + p.a / 2 }))
  // Linhas horizontais: entre duas filas, um encaixe por bocado (as filas podem
  // ter cortes diferentes, ex.: 1 parte em cima e 2 em baixo)
  const fronteiras = [...new Set(partes.filter((p) => p.y + p.a < 1 - PERTO).map((p) => p.y + p.a))]
  const horizontais = fronteiras.flatMap((linha) => {
    const tocam = partes.filter((p) => iguais(p.y + p.a, linha) || iguais(p.y, linha))
    const cortes = [...new Set(tocam.flatMap((p) => [p.x, p.x + p.l]).map((x) => Math.round(x * 1e6) / 1e6))].sort(
      (a, b) => a - b,
    )
    return cortes.slice(1).map((fim, i) => ({ eixo: 'h', linha, centro: (cortes[i] + fim) / 2 }))
  })
  return [...horizontais, ...verticais].map((e) => ({ ...e, sinal: sinal() }))
}

/** Os pontos de um encaixe (unidades): P = o centro na linha, t = para onde se anda, n = para onde vai a bola. */
function pontosDoEncaixe(P, t, n) {
  const { pescoco, raio, sai } = ENCAIXE
  const ponto = (ao, fora) => [P[0] + ao * t[0] + fora * n[0], P[1] + ao * t[1] + fora * n[1]]
  const centro = ponto(0, sai - raio)
  const subida = sai - raio - Math.sqrt(raio * raio - pescoco * pescoco) // onde o pescoço encontra a bola
  const inicio = ponto(-pescoco, subida)
  const fim = ponto(pescoco, subida)
  // A volta grande da bola (a que passa pelo lado de fora)
  const angulo = (q) => Math.atan2(q[1] - centro[1], q[0] - centro[0])
  const a1 = angulo(inicio)
  let delta = angulo(fim) - a1
  if (delta > Math.PI) delta -= 2 * Math.PI
  if (delta <= -Math.PI) delta += 2 * Math.PI
  const volta = delta > 0 ? delta - 2 * Math.PI : delta + 2 * Math.PI
  const PASSOS = 16
  const arco = Array.from({ length: PASSOS + 1 }, (_, i) => {
    const a = a1 + (volta * i) / PASSOS
    return [centro[0] + raio * Math.cos(a), centro[1] + raio * Math.sin(a)]
  })
  return [ponto(-pescoco, 0), ...arco, ponto(pescoco, 0)]
}

/** A forma de uma parte: { caixa, caminho } (ver o início do ficheiro). */
export function formaDaParte(parte, encaixes) {
  const { largura: W, altura: H } = UNIDADES
  const x0 = parte.x * W
  const x1 = (parte.x + parte.l) * W
  const y0 = parte.y * H
  const y1 = (parte.y + parte.a) * H

  // Os 4 lados, no sentido dos ponteiros do relógio: [eixo, linha, de, até, ponto(c)]
  const lados = [
    ['h', parte.y, parte.x, parte.x + parte.l, (c) => [c * W, y0]],
    ['v', parte.x + parte.l, parte.y, parte.y + parte.a, (c) => [x1, c * H]],
    ['h', parte.y + parte.a, parte.x + parte.l, parte.x, (c) => [c * W, y1]],
    ['v', parte.x, parte.y + parte.a, parte.y, (c) => [x0, c * H]],
  ]
  const pontos = [[x0, y0]]
  for (const [eixo, linha, de, ate, noLado] of lados) {
    const frente = ate > de ? 1 : -1
    const t = eixo === 'h' ? [frente, 0] : [0, frente]
    const aqui = encaixes
      .filter((e) => e.eixo === eixo && iguais(e.linha, linha) && (e.centro - de) * frente > 0 && (ate - e.centro) * frente > 0)
      .sort((a, b) => (a.centro - b.centro) * frente)
    for (const e of aqui) {
      const n = eixo === 'h' ? [0, e.sinal] : [e.sinal, 0]
      pontos.push(...pontosDoEncaixe(noLado(e.centro), t, n))
    }
    pontos.push(noLado(ate))
  }

  const caixa = { x: x0 - MARGEM, y: y0 - MARGEM, l: x1 - x0 + 2 * MARGEM, a: y1 - y0 + 2 * MARGEM }
  const numero = (v) => Number(v.toFixed(4))
  const caminho =
    pontos
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${numero((x - caixa.x) / caixa.l)} ${numero((y - caixa.y) / caixa.a)}`)
      .join(' ') + ' Z'
  return {
    caixa: { x: caixa.x / W, y: caixa.y / H, l: caixa.l / W, a: caixa.a / H },
    caminho,
  }
}

/** As partes com a sua forma (`forma`), com encaixes sorteados. */
export function comForma(partes, aleatorio = Math.random) {
  const encaixes = encaixesDe(partes, aleatorio)
  return partes.map((parte) => ({ ...parte, forma: formaDaParte(parte, encaixes) }))
}
