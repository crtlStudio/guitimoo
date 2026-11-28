import { describe, expect, it } from 'vitest'
import { MESA, PARES_DO_JUNTAR, PECA, criarJuntar, estaoAEncaixar, larguraDaPeca, lugarLivre, seTapam, sitiosDoEncaixe } from './juntar'

describe('criarJuntar', () => {
  it.each(Object.entries(PARES_DO_JUNTAR))('no %s, há 2 peças por par, todas dentro da mesa e sem se taparem', (escalao, pares) => {
    for (let vez = 0; vez < 50; vez++) {
      const { pecas } = criarJuntar(escalao)
      expect(pecas).toHaveLength(2 * pares)
      for (const p of pecas) {
        expect(p.x).toBeGreaterThanOrEqual(0)
        expect(p.x + p.largura).toBeLessThanOrEqual(MESA.largura)
        expect(p.y + PECA.altura).toBeLessThanOrEqual(MESA.altura + 0.01)
        // há sempre lugar para outra peça por cima
        expect(p.y - PECA.altura - PECA.pinos).toBeGreaterThanOrEqual(-0.01)
        // nenhuma tapa outra
        expect(pecas.some((o) => o !== p && seTapam(p, o, 0))).toBe(false)
        const par = pecas.filter((o) => o.par === p.par)
        expect(par.map((o) => o.tipo).sort()).toEqual(['numero', 'quantidade'])
      }
    }
  })
})

describe('encaixe', () => {
  const q = { tipo: 'quantidade' }
  const n = { tipo: 'numero' }
  it('encaixa com uma peça mesmo por cima ou por baixo da outra', () => {
    expect(estaoAEncaixar(n, { x: 11, y: 20 - PECA.altura + 2 }, q, { x: 10, y: 20 })).toBe(true)
    expect(estaoAEncaixar(q, { x: 10, y: 20 + PECA.altura - 1 }, n, { x: 10, y: 20 })).toBe(true)
  })
  it('não encaixa longe, ao lado, nem duas do mesmo tipo', () => {
    expect(estaoAEncaixar(n, { x: 40, y: 10 }, q, { x: 10, y: 20 })).toBe(false)
    expect(estaoAEncaixar(n, { x: 10 + PECA.largura, y: 20 }, q, { x: 10, y: 20 })).toBe(false)
    expect(estaoAEncaixar(q, { x: 10, y: 20 - PECA.altura }, q, { x: 10, y: 20 })).toBe(false)
  })
  it('encaixadas, ficam uma mesmo por cima da outra, dentro da mesa', () => {
    expect(sitiosDoEncaixe({ x: 12, y: 15 }, { x: 10, y: 25 })).toMatchObject({ movida: { x: 10, y: 25 - PECA.altura }, fixa: { x: 10, y: 25 } })
    // larguras diferentes: os meios ficam alinhados
    const { movida: m } = sitiosDoEncaixe({ x: 12, y: 15, largura: 8 }, { x: 10, y: 25, largura: 16 })
    expect(m.x + 4).toBe(10 + 8)
    const { movida, fixa } = sitiosDoEncaixe({ x: 12, y: 30 }, { x: 10, y: MESA.altura - PECA.altura })
    expect(movida.y).toBe(fixa.y + PECA.altura)
    expect(movida.y + PECA.altura).toBeLessThanOrEqual(MESA.altura)
  })
})

describe('lugarLivre', () => {
  it('fica onde está se não tapa nenhuma', () => {
    expect(lugarLivre({ x: 10, y: 10 }, [{ x: 50, y: 10 }])).toEqual({ x: 10, y: 10 })
  })
  it('sai de cima das outras, para o sítio livre mais perto', () => {
    const outras = [{ x: 10, y: 20 }, { x: 10, y: 20 - PECA.altura }]
    const livre = lugarLivre({ x: 12, y: 18 }, outras)
    expect(outras.some((o) => seTapam(livre, o))).toBe(false)
    expect(Math.hypot(livre.x - 12, livre.y - 18)).toBeLessThan(PECA.largura + 2)
  })
})

describe('larguraDaPeca', () => {
  it('é à medida do que está dentro', () => {
    expect(larguraDaPeca({ mostra: 'numero', numero: 3 })).toBeLessThan(larguraDaPeca({ mostra: 'numero', numero: 12 }))
    expect(larguraDaPeca({ mostra: 'desenhos', numero: 2 })).toBeLessThan(larguraDaPeca({ mostra: 'desenhos', numero: 8 }))
    expect(larguraDaPeca({ mostra: 'conta', conta: { a: 3, b: 2, sinal: '+' } })).toBeGreaterThan(larguraDaPeca({ mostra: 'numero', numero: 5 }))
  })
})
