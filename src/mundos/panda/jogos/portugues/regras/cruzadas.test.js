import { expect, it } from 'vitest'
import { imagemDaPalavra } from '../../../../../comum/componentes/imagensDasPalavras'
import { ABECEDARIO, MAX_COLUNAS, MAX_LINHAS, PALAVRAS_CRUZADAS, QUANTAS_CRUZADAS, casaDoDesenho, casasDe, chave, grelhaDe, sortearCruzadas } from './cruzadas'

it.each(['5-6', '7-8'])('nível %s: as palavras têm imagem e só letras do abecedário, sem repetidas', (escalao) => {
  const todas = PALAVRAS_CRUZADAS[escalao]
  expect(new Set(todas).size).toBe(todas.length)
  for (const p of todas) {
    expect(imagemDaPalavra(p), p).toBeTruthy()
    for (const letra of p) expect(ABECEDARIO).toContain(letra)
  }
})

it.each(['5-6', '7-8'])('nível %s: a grelha cabe, as palavras cruzam-se e não se encostam nem se repetem', (escalao) => {
  let antes = []
  for (let vez = 0; vez < 200; vez++) {
    const { linhas, colunas, palavras } = sortearCruzadas(escalao)
    expect(linhas).toBeLessThanOrEqual(MAX_LINHAS)
    expect(colunas).toBeLessThanOrEqual(MAX_COLUNAS)
    expect(palavras.length).toBe(QUANTAS_CRUZADAS[escalao])
    expect(new Set(palavras.map((p) => chave(p.l, p.c))).size).toBe(palavras.length)

    const grelha = grelhaDe(palavras)
    for (const p of palavras) expect(casasDe(p).map(([l, c]) => grelha.get(chave(l, c))).join('')).toBe(p.palavra)

    // Os desenhos: dentro da grelha, em casas vazias e todas diferentes
    const desenhos = palavras.map(casaDoDesenho)
    expect(new Set(desenhos.map((d) => chave(...d))).size).toBe(palavras.length)
    for (const [l, c] of desenhos) {
      expect(Math.min(l, c)).toBeGreaterThanOrEqual(0)
      expect(grelha.has(chave(l, c))).toBe(false)
    }

    // As filas de 2 ou mais letras seguidas são exatamente as palavras
    const filas = (n, m, casa) =>
      Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => grelha.get(casa(i, j)) ?? ' ').join(''))
    const seguidas = [...filas(linhas, colunas, (l, c) => chave(l, c)), ...filas(colunas, linhas, (c, l) => chave(l, c))]
      .flatMap((fila) => fila.split(' '))
      .filter((s) => s.length > 1)
    expect(seguidas.sort()).toEqual(palavras.map((p) => p.palavra).sort())

    for (const p of palavras) expect(antes).not.toContain(p.palavra)
    antes = palavras.map((p) => p.palavra)
  }
})
