import { describe, expect, it } from 'vitest'
import { imagemDaPalavra } from '../../../../../comum/componentes/imagensDasPalavras'
import { PALAVRAS_DA_INICIAL, RIMAS, TIPOS, comMaiuscula, criarRondaInicial, palavrasDaRonda, partesDaPalavra } from './inicial'

describe.each(Object.keys(TIPOS))('palavras parecidas: %s', (tipo) => {
  const { chave, palavras } = TIPOS[tipo]

  it('4 opções, só a certa é parecida com a da caixa, e nunca é a própria', () => {
    for (let vez = 0; vez < 200; vez++) {
      const { alvo, certa, opcoes } = criarRondaInicial([], Math.random, tipo)
      expect(opcoes).toHaveLength(4)
      expect(opcoes).toContain(certa)
      expect(certa).not.toBe(alvo)
      expect(opcoes.filter((o) => chave(o) === chave(alvo))).toEqual([certa])
      expect(new Set(opcoes.map(chave)).size).toBe(4)
    }
  })

  it('nenhuma palavra se repete até se gastarem todas; depois recomeça', () => {
    let usadas = []
    for (let vez = 0; vez < 3; vez++) {
      const ronda = criarRondaInicial(usadas, Math.random, tipo)
      expect(ronda.recomecou).toBe(false)
      for (const p of palavrasDaRonda(ronda)) expect(usadas).not.toContain(p)
      usadas = [...usadas, ...palavrasDaRonda(ronda)]
    }
    expect(criarRondaInicial(palavras, Math.random, tipo)).toMatchObject({ recomecou: true })
  })

  it('todas as palavras têm desenho', () => {
    for (const p of palavras) expect(imagemDaPalavra(p), p).not.toBeNull()
  })
})

it('as palavras de cada rima acabam mesmo nela, e nenhuma está em duas rimas', () => {
  const todas = RIMAS.flatMap((r) => r.palavras)
  expect(new Set(todas).size).toBe(todas.length)
  for (const { rima, palavras } of RIMAS) for (const p of palavras) expect(p.endsWith(rima), p).toBe(true)
  expect(new Set(PALAVRAS_DA_INICIAL).size).toBe(PALAVRAS_DA_INICIAL.length)
})

it('a parte a vermelho', () => {
  expect(comMaiuscula('CÃO')).toBe('Cão')
  expect(partesDaPalavra('SOL', 'inicio')).toEqual(['', 'S', 'ol'])
  expect(partesDaPalavra('CASA', 'fim')).toEqual(['Cas', 'a', ''])
  expect(partesDaPalavra('SAPATO', 'rima')).toEqual(['Sap', 'ato', ''])
})
