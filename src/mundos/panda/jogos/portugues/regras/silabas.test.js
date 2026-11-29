import { expect, it, vi } from 'vitest'
import { NIVEIS_DAS_SILABAS, caixaCerta, palavraDasSilabas } from './silabas'

// Um telemóvel a fingir, só para os sacos
vi.mock('@capacitor/preferences', () => {
  const guardado = new Map()
  return {
    Preferences: {
      get: async ({ key }) => ({ value: guardado.get(key) ?? null }),
      set: async ({ key, value }) => guardado.set(key, value),
    },
  }
})

it.each(['3-4', '5-6', '7-8'])('nível %s: nem a palavra nem o número de sílabas se repetem seguidos', async (escalao) => {
  const { lista } = NIVEIS_DAS_SILABAS[escalao]
  const saidas = []
  for (let i = 0; i < 200; i++) saidas.push(await palavraDasSilabas(escalao, lista))
  for (let i = 1; i < saidas.length; i++) {
    expect(saidas[i].silabas.length).not.toBe(saidas[i - 1].silabas.length)
    // Nem nas 4 rondas anteriores: num jogo de 5, nenhuma palavra se repete
    expect(saidas.slice(Math.max(0, i - 4), i)).not.toContain(saidas[i])
  }
})

it.each([['3-4', 1, 2], ['5-6', 2, 4], ['7-8', 3, 5]])('sílabas no nível %s: de %i a %i', (escalao, minimo, maximo) => {
  const { lista, opcoes } = NIVEIS_DAS_SILABAS[escalao]
  const quantas = lista.map((p) => p.silabas.length)
  expect(Math.min(...quantas)).toBe(minimo)
  expect(Math.max(...quantas)).toBe(maximo)
  for (const n of quantas) expect(opcoes).toContain(n)
  expect(new Set(lista.map((p) => p.palavra)).size).toBe(lista.length)
})

it('formar as sílabas: a caixa só está certa com as letras todas, e as iguais trocam-se', () => {
  const silabas = ['BA', 'NA', 'NA']
  expect(caixaCerta(silabas, { 0: 0 }, 0)).toBe(false) // falta o A
  expect(caixaCerta(silabas, { 0: 0, 1: 0 }, 0)).toBe(true)
  expect(caixaCerta(silabas, { 0: 0, 1: 0, 2: 0 }, 0)).toBe(false) // tem um N a mais
  expect(caixaCerta(silabas, { 2: 2, 1: 2 }, 2)).toBe(true) // os N e os A trocam-se
})
