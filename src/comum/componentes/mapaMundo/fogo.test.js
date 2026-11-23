import { describe, expect, it } from 'vitest'
import { explosoes } from './fogo'

// O foguete sobe em 0,5 s e as faíscas apagam-se em 1,1 s
const DEPOIS_DE_COMECAR = 0.5 + 1.1

describe('explosoes', () => {
  it('cabem na duração do som: a última apaga-se mesmo no fim', () => {
    const lista = explosoes(5.7)
    expect(lista).toHaveLength(11)
    expect(lista[0].atraso).toBe(0)
    expect(lista.at(-1).atraso + DEPOIS_DE_COMECAR).toBeCloseTo(5.7)
  })

  it('ficam espalhadas por igual, pela ordem', () => {
    const atrasos = explosoes(5.7).map((e) => e.atraso)
    const passos = atrasos.slice(1).map((a, i) => a - atrasos[i])
    passos.forEach((p) => expect(p).toBeCloseTo(passos[0]))
  })

  it('um som curto tem pelo menos 3 explosões, sem atrasos negativos', () => {
    const lista = explosoes(1)
    expect(lista).toHaveLength(3)
    lista.forEach((e) => expect(e.atraso).toBeGreaterThanOrEqual(0))
  })

  it('cada explosão tem sítio e cores', () => {
    explosoes(5.7).forEach((e) => {
      expect(e.x).toBeGreaterThan(0)
      expect(e.y).toBeGreaterThan(0)
      expect(e.cores.length).toBeGreaterThan(0)
    })
  })
})
