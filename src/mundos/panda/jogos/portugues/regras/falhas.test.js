import { describe, expect, it } from 'vitest'
import { ZONA, NIVEIS_DAS_FALHAS, criarRondaFalhas } from './falhas'

describe.each(Object.entries(NIVEIS_DAS_FALHAS))('letras em falta, nível %s', (escalao, nivel) => {
  it.each(nivel.lista.map((p) => [p.palavra, p]))('%s', (palavra, item) => {
    for (let vez = 0; vez < 30; vez++) {
      const { falhas, pecas, lado } = criarRondaFalhas(item, escalao)
      expect(falhas).toHaveLength(nivel.falhas)
      expect(falhas).not.toContain(0)
      // Nunca 3 em falta seguidas
      expect(falhas.some((i) => falhas.includes(i + 1) && falhas.includes(i + 2))).toBe(false)
      // As peças que faltam estão todas no monte
      expect(pecas).toHaveLength(nivel.pecas)
      const fora = pecas.map((l) => l.letra)
      for (const i of falhas) {
        expect(fora).toContain(palavra[i])
        fora.splice(fora.indexOf(palavra[i]), 1)
      }
      // Cada peça certa está por baixo de outra, e nenhuma sai da zona
      falhas.forEach((_, n) => {
        const porCima = pecas.slice(falhas.length).some((p) => Math.abs(p.x - pecas[n].x) < lado / 2 && Math.abs(p.y - pecas[n].y) < lado / 2)
        expect(porCima).toBe(true)
      })
      for (const p of pecas) {
        expect(p.x).toBeGreaterThanOrEqual(ZONA.x + lado / 2)
        expect(p.x).toBeLessThanOrEqual(ZONA.x + ZONA.largura - lado / 2)
        expect(p.y).toBeGreaterThanOrEqual(ZONA.y + lado / 2)
        expect(p.y).toBeLessThanOrEqual(ZONA.y + ZONA.altura - lado / 2)
      }
    }
  })
})
