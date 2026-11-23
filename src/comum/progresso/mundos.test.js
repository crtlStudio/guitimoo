import { describe, expect, it } from 'vitest'
import {
  completarNivel,
  estrelasDosNiveis,
  estrelasVazias,
  nivelEstaAberto,
  repararEstrelasDosNiveis,
} from './mundos'
import { criarProgresso, repararProgresso } from './progresso'

describe('estrelas dos níveis', () => {
  it('quem nunca jogou tem os 5 níveis a 0', () => {
    expect(estrelasDosNiveis(criarProgresso(), 'sapo')).toEqual([0, 0, 0, 0, 0])
    expect(estrelasVazias()).toEqual([0, 0, 0, 0, 0])
  })

  it('repara listas estragadas ou de antes dos mundos', () => {
    expect(repararEstrelasDosNiveis(undefined)).toEqual([0, 0, 0, 0, 0])
    expect(repararEstrelasDosNiveis('3')).toEqual([0, 0, 0, 0, 0])
    expect(repararEstrelasDosNiveis([3, 9, -1, 'x', 1.5, 2])).toEqual([3, 3, 0, 0, 0])
    expect(repararEstrelasDosNiveis([2])).toEqual([2, 0, 0, 0, 0])
  })

  it('o progresso lido do telemóvel guarda as estrelas dos níveis', () => {
    const p = completarNivel(criarProgresso(), 'sapo', 1, 2)
    const lido = repararProgresso(JSON.parse(JSON.stringify(p)))
    expect(estrelasDosNiveis(lido, 'sapo')).toEqual([2, 0, 0, 0, 0])
  })

  it('progresso guardado antes dos mundos começa com os níveis a 0', () => {
    const antigo = JSON.parse(JSON.stringify(criarProgresso()))
    delete antigo.perfis.principal.mascotes.sapo.estrelasDosNiveis
    expect(estrelasDosNiveis(repararProgresso(antigo), 'sapo')).toEqual([0, 0, 0, 0, 0])
  })
})

describe('nivelEstaAberto', () => {
  it('no início só o nível 1 está aberto', () => {
    const e = [0, 0, 0, 0, 0]
    expect([1, 2, 3, 4, 5].map((n) => nivelEstaAberto(e, n))).toEqual([true, false, false, false, false])
  })

  it('completar um nível abre o seguinte', () => {
    const e = [3, 1, 0, 0, 0]
    expect([1, 2, 3, 4, 5].map((n) => nivelEstaAberto(e, n))).toEqual([true, true, true, false, false])
  })

  it('números fora de 1 a 5 nunca estão abertos', () => {
    expect(nivelEstaAberto([3, 3, 3, 3, 3], 0)).toBe(false)
    expect(nivelEstaAberto([3, 3, 3, 3, 3], 6)).toBe(false)
  })
})

describe('completarNivel', () => {
  it('guarda as estrelas e abre o nível seguinte', () => {
    const p = completarNivel(criarProgresso(), 'sapo', 1, 3)
    const e = estrelasDosNiveis(p, 'sapo')
    expect(e).toEqual([3, 0, 0, 0, 0])
    expect(nivelEstaAberto(e, 2)).toBe(true)
  })

  it('não muda o progresso que recebeu', () => {
    const antes = criarProgresso()
    completarNivel(antes, 'sapo', 1, 3)
    expect(estrelasDosNiveis(antes, 'sapo')).toEqual([0, 0, 0, 0, 0])
  })

  it('só muda a mascote indicada', () => {
    const p = completarNivel(criarProgresso(), 'sapo', 1, 2)
    expect(estrelasDosNiveis(p, 'panda')).toEqual([0, 0, 0, 0, 0])
  })

  it('repetir um nível guarda a melhor pontuação', () => {
    let p = completarNivel(criarProgresso(), 'sapo', 1, 3)
    p = completarNivel(p, 'sapo', 1, 1)
    expect(estrelasDosNiveis(p, 'sapo')[0]).toBe(3)
    p = completarNivel(completarNivel(criarProgresso(), 'sapo', 1, 1), 'sapo', 1, 2)
    expect(estrelasDosNiveis(p, 'sapo')[0]).toBe(2)
  })

  it('nível fechado, 0 estrelas ou números estranhos não mudam nada', () => {
    const p = criarProgresso()
    expect(completarNivel(p, 'sapo', 2, 3)).toBe(p)
    expect(completarNivel(p, 'sapo', 1, 0)).toBe(p)
    expect(completarNivel(p, 'sapo', 9, 3)).toBe(p)
  })

  it('mais de 3 estrelas contam como 3', () => {
    const p = completarNivel(criarProgresso(), 'sapo', 1, 7)
    expect(estrelasDosNiveis(p, 'sapo')[0]).toBe(3)
  })
})
