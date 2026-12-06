// ============================================================
// Regras do jogo "Legendas" (Vila da Coruja, nível 3): um desenho ao centro
// com setas para algumas partes; a criança põe cada palavra no seu lugar.
//
// Os desenhos e as partes estão em dados/legendas.json: cada parte tem a
// palavra e o ponto (x, y, em % do desenho) para onde a seta aponta. As
// primeiras partes de cada desenho são as do Fácil.
// Funções puras, com testes ao lado.
// ============================================================
import desenhos from '../../../dados/legendas.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'

export const DESENHOS = desenhos

/** Quantos desenhos tem um jogo. */
export const RONDAS = 5

/** Quantas partes se legendam em cada nível. */
export const PARTES = { '3-4': 3, '5-6': 4, '7-8': 5 }

/**
 * Onde fica o desenho no ecrã, em cqw (o ecrã tem 100 × 56,25): um quadrado
 * ao centro, por baixo das palavras. As legendas ficam dos dois lados.
 */
export const DESENHO = { x: 29.5, y: 14, tamanho: 41 }

/** As legendas: o retângulo de cada uma (cqw) e o espaço mínimo entre elas. */
export const LEGENDA = { largura: 21, altura: 5.2, espaco: 7.4, margem: 3, cima: 15.5, baixo: 53 }

/**
 * Escolhe o desenho seguinte: nunca um dos `recentes` (ids) e sem nenhuma
 * palavra do anterior (a regra de ouro). Se não houver, vale qualquer outro.
 */
export function escolherDesenho(escalao, recentes = [], anteriores = [], aleatorio = Math.random) {
  const quantas = PARTES[escalao] ?? PARTES['3-4']
  const palavrasDe = (d) => d.partes.slice(0, quantas).map((p) => p.palavra)
  const semRepetir = DESENHOS.filter(
    (d) => !recentes.includes(d.id) && palavrasDe(d).every((palavra) => !anteriores.includes(palavra)),
  )
  const fonte = semRepetir.length > 0 ? semRepetir : DESENHOS.filter((d) => d.id !== recentes[0])
  return fonte[Math.floor(aleatorio() * fonte.length)]
}

/**
 * As legendas de um desenho num nível: [{ palavra, ponto, lado, x, y }]
 * - ponto: para onde aponta a seta (cqw do ecrã)
 * - lado: 'esquerda' ou 'direita' (do desenho); x, y: o canto do retângulo (cqw)
 * Cada uma fica do lado do seu ponto (as do meio, do lado com menos), à
 * altura dele, afastadas umas das outras para não se taparem.
 */
export function legendasDoDesenho(desenho, escalao) {
  const partes = desenho.partes.slice(0, PARTES[escalao] ?? PARTES['3-4'])
  const contagem = { esquerda: 0, direita: 0 }
  const comLado = partes.map((parte) => {
    let lado = parte.x < 50 ? 'esquerda' : parte.x > 50 ? 'direita' : null
    lado ??= contagem.esquerda <= contagem.direita ? 'esquerda' : 'direita'
    contagem[lado] += 1
    const ponto = { x: DESENHO.x + (parte.x / 100) * DESENHO.tamanho, y: DESENHO.y + (parte.y / 100) * DESENHO.tamanho }
    return { palavra: parte.palavra, ponto, lado }
  })

  const legendas = []
  for (const lado of ['esquerda', 'direita']) {
    const doLado = comLado.filter((l) => l.lado === lado).sort((a, b) => a.ponto.y - b.ponto.y)
    // O centro de cada uma: à altura do ponto, empurrada para baixo se bater
    // na de cima; no fim, se passou do fundo, sobe tudo o que for preciso
    const meio = LEGENDA.altura / 2
    const centros = []
    for (const l of doLado) {
      const desejado = Math.min(Math.max(l.ponto.y, LEGENDA.cima + meio), LEGENDA.baixo - meio)
      centros.push(centros.length ? Math.max(desejado, centros.at(-1) + LEGENDA.espaco) : desejado)
    }
    for (let i = centros.length - 1; i >= 0; i--) {
      const limite = i === centros.length - 1 ? LEGENDA.baixo - meio : centros[i + 1] - LEGENDA.espaco
      centros[i] = Math.min(centros[i], limite)
    }
    const x = lado === 'esquerda' ? LEGENDA.margem : 100 - LEGENDA.margem - LEGENDA.largura
    doLado.forEach((l, i) => legendas.push({ ...l, x, y: centros[i] - meio }))
  }
  return legendas
}

/**
 * Uma ronda: o desenho, as legendas e as palavras baralhadas (em cima).
 * Devolve também as novas `recentes` (ids dos desenhos) e as `palavras` usadas.
 */
export function criarRonda(escalao, recentes = [], anteriores = [], aleatorio = Math.random) {
  const desenho = escolherDesenho(escalao, recentes, anteriores, aleatorio)
  const legendas = legendasDoDesenho(desenho, escalao)
  return {
    desenho,
    legendas,
    palavras: baralhar(
      legendas.map((l) => l.palavra),
      aleatorio,
    ),
    recentes: [desenho.id, ...recentes.filter((id) => id !== desenho.id)].slice(0, 6),
  }
}
