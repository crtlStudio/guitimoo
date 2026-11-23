import { describe, expect, it } from 'vitest'
import { caminhoEntre, lugarDoSapo, pedraDoEndereco, pedrasDoMundo } from './caminho'

describe('caminhoEntre', () => {
  it('sobe pedra a pedra, sem a pedra onde já está', () => {
    expect(caminhoEntre(0, 3)).toEqual([1, 2, 3])
    expect(caminhoEntre(1, 2)).toEqual([2])
  })

  it('também desce', () => {
    expect(caminhoEntre(4, 2)).toEqual([3, 2])
  })

  it('se já lá está, não salta', () => {
    expect(caminhoEntre(2, 2)).toEqual([])
  })
})

describe('lugarDoSapo', () => {
  it('põe o sapo no ponto da pedra, com a altura × o fator da pedra', () => {
    expect(lugarDoSapo({ x: 43, y: 63.5, fator: 0.5 }, 30)).toEqual({ left: '43%', top: '63.5%', height: '15%' })
  })
})

describe('pedrasDoMundo', () => {
  it('põe a pedra do início antes das pedras dos níveis', () => {
    const mundo = { inicio: 'i', niveis: ['n1', 'n2'] }
    expect(pedrasDoMundo(mundo)).toEqual(['i', 'n1', 'n2'])
  })
})

describe('pedraDoEndereco', () => {
  it('aceita só números de pedras que existem', () => {
    expect(pedraDoEndereco('3', 6)).toBe(3)
    expect(pedraDoEndereco('0', 6)).toBe(0)
    expect(pedraDoEndereco('6', 6)).toBe(null)
    expect(pedraDoEndereco('abc', 6)).toBe(null)
    expect(pedraDoEndereco(null, 6)).toBe(null)
    expect(pedraDoEndereco('', 6)).toBe(null)
  })
})
