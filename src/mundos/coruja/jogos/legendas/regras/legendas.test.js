import { describe, expect, it } from 'vitest'
import { DESENHOS, LEGENDA, PARTES, criarRonda, legendasDoDesenho } from './legendas'

// Os nomes das imagens dos desenhos (sem a pasta e sem o .webp)
const IMAGENS = Object.keys(import.meta.glob('../../../imagens/legendas/*.webp')).map((caminho) =>
  caminho.split('/').at(-1).replace('.webp', ''),
)

describe('legendas', () => {
  it('cada desenho tem imagem, 5 partes diferentes e pontos dentro do desenho', () => {
    for (const desenho of DESENHOS) {
      expect(IMAGENS, desenho.id).toContain(desenho.id)
      expect(desenho.partes).toHaveLength(5)
      expect(new Set(desenho.partes.map((p) => p.palavra)).size).toBe(5)
      for (const { x, y } of desenho.partes) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(100)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(100)
      }
    }
  })

  it.each(Object.entries(PARTES))('no %s, as %i legendas de cada desenho não se tapam e cabem no ecrã', (escalao, quantas) => {
    for (const desenho of DESENHOS) {
      const legendas = legendasDoDesenho(desenho, escalao)
      expect(legendas).toHaveLength(quantas)
      for (const lado of ['esquerda', 'direita']) {
        const ys = legendas
          .filter((l) => l.lado === lado)
          .map((l) => l.y)
          .sort((a, b) => a - b)
        ys.forEach((y, i) => {
          expect(y).toBeGreaterThanOrEqual(LEGENDA.cima - 0.01)
          expect(y + LEGENDA.altura).toBeLessThanOrEqual(LEGENDA.baixo + 0.01)
          if (i > 0) expect(y - ys[i - 1]).toBeGreaterThanOrEqual(LEGENDA.espaco - 0.01)
        })
      }
    }
  })

  it.each(Object.keys(PARTES))('no %s, um desenho nunca tem palavras do anterior nem repete os recentes', (escalao) => {
    let recentes = []
    let anteriores = []
    for (let vez = 0; vez < 40; vez++) {
      const ronda = criarRonda(escalao, recentes, anteriores)
      expect(recentes).not.toContain(ronda.desenho.id)
      for (const palavra of ronda.palavras) expect(anteriores).not.toContain(palavra)
      recentes = ronda.recentes
      anteriores = ronda.palavras
    }
  })
})
