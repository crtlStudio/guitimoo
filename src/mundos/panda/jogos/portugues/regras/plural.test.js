import { expect, it, vi } from 'vitest'
import { imagemDaPalavra } from '../../../../../comum/componentes/imagensDasPalavras'
import { GENEROS, NIVEIS_DO_GENERO, sortearGeneros } from './genero'
import { NIVEIS_DO_PLURAL, PLURAIS, criarLinha, espacosDe, sortearCaixas } from './plural'

const JOGOS = [
  ['plural', PLURAIS, NIVEIS_DO_PLURAL, sortearCaixas],
  ['género', GENEROS, NIVEIS_DO_GENERO, sortearGeneros],
]

// Um telemóvel a fingir, só para o saco
vi.mock('@capacitor/preferences', () => {
  const guardado = new Map()
  return {
    Preferences: {
      get: async ({ key }) => ({ value: guardado.get(key) ?? null }),
      set: async ({ key, value }) => guardado.set(key, value),
    },
  }
})

it.each(JOGOS)('%s: cada palavra só existe uma vez, tem imagem e as 3 opções são diferentes', (_, pares) => {
  expect(new Set(pares.map((p) => p.singular)).size).toBe(pares.length)
  for (const p of pares) {
    expect(imagemDaPalavra(p.imagem ?? p.singular), p.singular).toBeTruthy()
    expect(new Set(criarLinha(p, true).opcoes).size).toBe(3)
    expect(criarLinha(p, true)).toMatchObject({ dado: p.plural, certa: p.singular })
    expect(criarLinha(p, false)).toMatchObject({ dado: p.singular, certa: p.plural })
  }
})

it.each(JOGOS.flatMap((jogo) => ['5-6', '7-8'].map((escalao) => [escalao, ...jogo])))('nível %s, %s: o tamanho certo, a variante alterna e não se repetem palavras da ronda anterior', async (escalao, _, _pares, niveis, sortear) => {
  const { variante, ...normal } = niveis[escalao]
  let antes = []
  for (let vez = 0; vez < 50; vez++) {
    const { caixas, icones } = await sortear(escalao)
    const esperado = variante && vez % 2 === 1 ? variante : normal
    expect(caixas.map((c) => c.length)).toEqual(Array(esperado.caixas).fill(esperado.linhas))
    // Cada linha de desenhos tem os seus dois desenhos espalhados
    const deIcones = caixas.flat().filter((l) => l.deIcones)
    expect(deIcones.length).toBe(esperado.deIcones ?? 0)
    expect(icones.map((i) => i.espaco).sort()).toEqual(deIcones.flatMap(espacosDe).sort())
    const palavras = caixas.flat().map((l) => l.singular)
    expect(new Set(palavras).size).toBe(palavras.length)
    for (const p of palavras) expect(antes).not.toContain(p)
    antes = palavras
  }
})
