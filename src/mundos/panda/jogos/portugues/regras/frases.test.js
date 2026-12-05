import { describe, expect, it } from 'vitest'
import { FRASES, FRASES_POR_ORDEM, baralharPalavras, dividirFrase } from './frases'

it('divide a frase', () => {
  expect(dividirFrase('A [vaca] dá [leite].')).toEqual({ textos: ['A ', ' dá ', '.'], faltam: ['vaca', 'leite'] })
})

describe.each([['5-6', 1, 1], ['7-8', 2, 3]])('frases do nível %s', (escalao, minimo, maximo) => {
  it('têm o número certo de palavras em falta e nenhuma palavra se repete', () => {
    const todas = FRASES[escalao].flatMap(({ frase, mais }) => {
      const { faltam } = dividirFrase(frase)
      expect(faltam.length).toBeGreaterThanOrEqual(minimo)
      expect(faltam.length).toBeLessThanOrEqual(maximo)
      return [...faltam, ...mais]
    })
    expect(new Set(todas).size).toBe(todas.length)
  })
})

describe.each([['3-4', 2, 2], ['5-6', 4, 5], ['7-8', 6, 7]])('ordena a frase, nível %s', (escalao, minimo, maximo) => {
  it.each(FRASES_POR_ORDEM[escalao])('%s', (frase) => {
    const palavras = frase.split(' ')
    expect(palavras.length).toBeGreaterThanOrEqual(minimo)
    expect(palavras.length).toBeLessThanOrEqual(maximo)
    expect(new Set(palavras).size).toBe(palavras.length)
    for (let i = 0; i < 20; i++) expect(baralharPalavras(palavras)).not.toEqual(palavras)
  })
})
