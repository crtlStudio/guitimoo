import { describe, expect, it } from 'vitest'
import { comForma, encaixesDe } from './forma'
import { FIGURAS, criarRonda, espalhar, partesDoNivel } from './puzzle'

// Os nomes das imagens do puzzle (sem a pasta e sem o .webp)
const IMAGENS = Object.keys(import.meta.glob('../../../imagens/puzzle/*.webp')).map((caminho) =>
  caminho.split('/').at(-1).replace('.webp', ''),
)

describe('puzzle', () => {
  it('todas as figuras têm imagem e não há figuras repetidas', () => {
    for (const figura of FIGURAS) expect(IMAGENS, figura.id).toContain(figura.id)
    expect(new Set(FIGURAS.map((f) => f.id)).size).toBe(FIGURAS.length)
  })

  it.each([
    ['3-4', 3],
    ['5-6', 5],
    ['7-8', 6],
  ])('no %s há %i partes que cobrem o tabuleiro todo', (escalao, quantas) => {
    const partes = partesDoNivel(escalao)
    expect(partes).toHaveLength(quantas)
    const area = partes.reduce((soma, p) => soma + p.l * p.a, 0)
    expect(area).toBeCloseTo(1)
    expect(new Set(partes.map((p) => p.id)).size).toBe(quantas)
  })

  it.each(['3-4', '5-6', '7-8'])('no %s as partes soltas não se tapam umas às outras', (escalao) => {
    for (let vez = 0; vez < 30; vez++) {
      const soltas = espalhar(partesDoNivel(escalao))
      for (const a of soltas) {
        for (const b of soltas) {
          if (a === b) continue
          const longe = Math.abs(a.solta.x - b.solta.x) >= (a.l + b.l) * 15 - 2 || Math.abs(a.solta.y - b.solta.y) >= 12
          expect(longe).toBe(true)
        }
      }
    }
  })

  it('não repete as figuras recentes', () => {
    let recentes = []
    const vistas = []
    for (let vez = 0; vez < 15; vez++) {
      const ronda = criarRonda('3-4', recentes)
      vistas.push(ronda.figura.id)
      recentes = ronda.recentes
    }
    expect(new Set(vistas).size).toBe(15)
  })
})

describe('forma de peça de puzzle', () => {
  it.each([
    ['3-4', 2],
    ['5-6', 6],
    ['7-8', 7],
  ])('no %s há %i encaixes, um por cada bocado de linha entre partes', (escalao, quantos) => {
    expect(encaixesDe(partesDoNivel(escalao))).toHaveLength(quantos)
  })

  it.each(['3-4', '5-6', '7-8'])('no %s cada parte tem um contorno fechado dentro da sua caixa', (escalao) => {
    for (const parte of comForma(partesDoNivel(escalao))) {
      const { caixa, caminho } = parte.forma
      expect(caminho).toMatch(/^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+)+ Z$/)
      const numeros = caminho.match(/[\d.]+/g).map(Number)
      for (const n of numeros) {
        expect(n).toBeGreaterThanOrEqual(0)
        expect(n).toBeLessThanOrEqual(1)
      }
      // A caixa tem a parte lá dentro
      expect(caixa.x).toBeLessThan(parte.x)
      expect(caixa.x + caixa.l).toBeGreaterThan(parte.x + parte.l)
    }
  })
})
