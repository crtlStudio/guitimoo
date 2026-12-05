import { describe, expect, it } from 'vitest'
import {
  abrirTudo,
  estrelasDosNiveis,
  estrelasVazias,
  nivelAtual,
  nivelEstaAberto,
  nivelSeguinte,
  nivelEstaCompleto,
  podeJogarNivel,
  repararEstrelasDosNiveis,
  somarEstrelasAoNivel,
} from './mundos'
import { criarProgresso, repararProgresso } from './progresso'

describe('estrelas dos níveis', () => {
  it('quem nunca jogou tem os 10 níveis a 0', () => {
    expect(estrelasDosNiveis(criarProgresso(), 'sapo')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    expect(estrelasVazias()).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })

  it('repara listas estragadas ou de antes dos mundos', () => {
    expect(repararEstrelasDosNiveis(undefined)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    expect(repararEstrelasDosNiveis('3')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    expect(repararEstrelasDosNiveis([130, -1, 'x', 1.5, 20, 99])).toEqual([130, 0, 0, 0, 20, 99, 0, 0, 0, 0])
    expect(repararEstrelasDosNiveis([25])).toEqual([25, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })

  it('o progresso lido do telemóvel guarda as estrelas dos níveis', () => {
    const p = somarEstrelasAoNivel(criarProgresso(), 'sapo', 1, 45)
    const lido = repararProgresso(JSON.parse(JSON.stringify(p)))
    expect(estrelasDosNiveis(lido, 'sapo')).toEqual([45, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })

  it('progresso guardado antes dos mundos começa com os níveis a 0', () => {
    const antigo = JSON.parse(JSON.stringify(criarProgresso()))
    delete antigo.perfis.principal.mascotes.sapo.estrelasDosNiveis
    expect(estrelasDosNiveis(repararProgresso(antigo), 'sapo')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })
})

describe('níveis abertos e completos', () => {
  it('no início só o nível 1 está aberto', () => {
    const e = [0, 0, 0, 0, 0]
    expect([1, 2, 3, 4, 5].map((n) => nivelEstaAberto(e, n))).toEqual([true, false, false, false, false])
  })

  it('com 100 estrelas o nível fica completo e abre o seguinte; com 95 ainda não', () => {
    expect(nivelEstaCompleto([95, 0, 0, 0, 0], 1)).toBe(false)
    expect(nivelEstaAberto([95, 0, 0, 0, 0], 2)).toBe(false)
    expect(nivelEstaCompleto([100, 0, 0, 0, 0], 1)).toBe(true)
    expect(nivelEstaAberto([100, 0, 0, 0, 0], 2)).toBe(true)
    expect(nivelEstaAberto([100, 0, 0, 0, 0], 3)).toBe(false)
  })

  it('números fora de 1 a 10 nunca estão abertos', () => {
    const tudo = Array(10).fill(100)
    expect(nivelEstaAberto(tudo, 0)).toBe(false)
    expect(nivelEstaAberto(tudo, 11)).toBe(false)
  })

  it('o nível atual é o primeiro por completar (ou o último, no fim)', () => {
    expect(nivelAtual([0, 0, 0, 0, 0])).toBe(1)
    expect(nivelAtual([60, 0, 0, 0, 0])).toBe(1)
    expect(nivelAtual([100, 35, 0, 0, 0])).toBe(2)
    expect(nivelAtual([100, 100, 100, 100, 100])).toBe(6)
    expect(nivelAtual(Array(10).fill(100))).toBe(10)
  })
})

describe('somarEstrelasAoNivel', () => {
  it('junta as estrelas ao nível; às 100 abre o seguinte', () => {
    let p = criarProgresso()
    for (let jogo = 0; jogo < 2; jogo++) p = somarEstrelasAoNivel(p, 'sapo', 1, 40) // 5 certas × 5 + 15
    expect(estrelasDosNiveis(p, 'sapo')[0]).toBe(80)
    expect(nivelEstaAberto(estrelasDosNiveis(p, 'sapo'), 2)).toBe(false)
    p = somarEstrelasAoNivel(p, 'sapo', 1, 40)
    expect(estrelasDosNiveis(p, 'sapo')[0]).toBe(120)
    expect(nivelEstaAberto(estrelasDosNiveis(p, 'sapo'), 2)).toBe(true)
  })

  it('não muda o progresso que recebeu', () => {
    const antes = criarProgresso()
    somarEstrelasAoNivel(antes, 'sapo', 1, 5)
    expect(estrelasDosNiveis(antes, 'sapo')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })

  it('só muda a mascote indicada', () => {
    const p = somarEstrelasAoNivel(criarProgresso(), 'sapo', 1, 5)
    expect(estrelasDosNiveis(p, 'panda')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })

  it('nível fechado, 0 estrelas ou números estranhos não mudam nada', () => {
    const p = criarProgresso()
    expect(somarEstrelasAoNivel(p, 'sapo', 2, 5)).toBe(p)
    expect(somarEstrelasAoNivel(p, 'sapo', 1, 0)).toBe(p)
    expect(somarEstrelasAoNivel(p, 'sapo', 11, 5)).toBe(p)
    expect(somarEstrelasAoNivel(p, 'sapo', 1, 2.5)).toBe(p)
  })
})

describe('níveis que não existem numa dificuldade (ex.: o 6 no Fácil)', () => {
  const cinco = [100, 100, 100, 100, 100, 0, 0, 0, 0, 0]
  it('o nível saltado não abre, e o seguinte abre com o de antes dele', () => {
    expect(nivelEstaAberto(cinco, 6, [6])).toBe(false)
    expect(nivelEstaAberto(cinco, 7, [6])).toBe(true)
    expect(nivelEstaAberto(cinco, 7)).toBe(false)
    expect(nivelSeguinte(5, [6])).toBe(7)
    expect(nivelSeguinte(5)).toBe(6)
  })
})

describe('abrir todos os níveis (Definições, só para adultos)', () => {
  const abertos = (p, mascote) => [1, 2, 7, 10, 11].map((n) => podeJogarNivel(p, mascote, n))

  it('por omissão estão fechados; abrir e fechar só muda essa mascote e não mexe nas estrelas', () => {
    const p = criarProgresso('facil')
    expect(abertos(p, 'panda')).toEqual([true, false, false, false, false])
    const aberto = repararProgresso(JSON.parse(JSON.stringify(abrirTudo(p, 'panda', true))))
    // (o 7 não existe no Fácil do Panda)
    expect(abertos(aberto, 'panda')).toEqual([true, true, false, true, false])
    expect(abertos(aberto, 'sapo')).toEqual([true, false, false, false, false])
    expect(estrelasDosNiveis(somarEstrelasAoNivel(aberto, 'panda', 10, 5), 'panda')[9]).toBe(5)
    expect(abrirTudo(aberto, 'panda', false)).toEqual(p)
  })
})
