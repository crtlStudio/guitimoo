import { describe, expect, it } from 'vitest'
import { opcoesDaResposta } from './cartao'
import {
  HISTORICO,
  IDADES_DA_CASINHA,
  NIVEIS,
  ajustarNivel,
  assinaturaDaCasinha,
  contasPossiveis,
  criarConta,
  criarDupla,
  duplasPossiveis,
  PARTE_DE_DUPLAS,
  opcoesDaConta,
  sortearConta,
} from './casinha'
import { assinatura } from './contasDoJogo'
import { repararProgresso } from './memoriaDaCasinha'

const fixo = (n) => () => n

describe('criarConta', () => {
  it('o todo é a soma das partes; a resposta é o círculo vazio', () => {
    expect(criarConta(5, 5, 'direita')).toMatchObject({ todo: 10, resposta: 5 })
    expect(criarConta(3, 7, 'esquerda')).toMatchObject({ todo: 10, resposta: 3 })
    expect(criarConta(6, 8, 'todo')).toMatchObject({ todo: 14, resposta: 14 })
  })

  it('a chave distingue o círculo vazio', () => {
    expect(criarConta(5, 5, 'direita').chave).not.toBe(criarConta(5, 5, 'todo').chave)
  })
})

describe('contasPossiveis', () => {
  it('no Fácil (3–4) não há casinha: só no Médio e no Difícil', () => {
    expect(IDADES_DA_CASINHA).toEqual(['5-6', '7-8'])
  })

  it('as partes somam sempre o todo e são pelo menos 1, em todos os níveis', () => {
    for (const escalao of Object.keys(NIVEIS)) {
      NIVEIS[escalao].forEach((_, nivel) => {
        const contas = contasPossiveis(escalao, nivel)
        expect(contas.length).toBeGreaterThan(0)
        contas.forEach((c) => {
          expect(c.esquerda + c.direita).toBe(c.todo)
          expect(c.esquerda).toBeGreaterThanOrEqual(1)
          expect(c.direita).toBeGreaterThanOrEqual(1)
        })
      })
    }
  })

  it('Médio: todos de 5 a 10; primeiro o vazio só nas partes, depois também no todo', () => {
    const primeiro = contasPossiveis('5-6', 0)
    primeiro.forEach((c) => {
      expect(c.todo).toBeGreaterThanOrEqual(5)
      expect(c.todo).toBeLessThanOrEqual(10)
      expect(c.vazio).not.toBe('todo')
    })
    expect(contasPossiveis('5-6', 1).some((c) => c.vazio === 'todo')).toBe(true)
  })

  it('Difícil: todos de 10 a 20, e depois os pares que fazem 50 e 100 (de 5 em 5 e de 10 em 10)', () => {
    contasPossiveis('7-8', 0).forEach((c) => {
      expect(c.todo).toBeGreaterThanOrEqual(10)
      expect(c.todo).toBeLessThanOrEqual(20)
    })
    contasPossiveis('7-8', 3).forEach((c) => {
      expect(c.todo).toBe(50)
      expect(c.esquerda % 5).toBe(0)
    })
    const cem = contasPossiveis('7-8', 4)
    cem.forEach((c) => {
      expect(c.todo).toBe(100)
      expect(c.esquerda % 10).toBe(0)
    })
    expect(cem.some((c) => c.esquerda === 30 && c.direita === 70)).toBe(true) // 30 + __ = 100
  })
})

describe('sortearConta', () => {
  it('não repete as contas do histórico', () => {
    let historico = []
    const chaves = []
    for (let i = 0; i < HISTORICO; i++) {
      const sorteio = sortearConta('5-6', 1, historico)
      chaves.push(sorteio.conta.chave)
      historico = sorteio.historico
    }
    expect(new Set(chaves).size).toBe(HISTORICO)
  })

  it('evita as contas que já saíram neste jogo (também na balança e no cartão)', () => {
    // 100 de 10 em 10: já saíram todas menos 30 + 70
    const evitar = [10, 20, 40].map((a) => assinatura(a, '+', 100 - a)).concat(assinatura(50, '+', 50))
    // 0.9 ≥ 2/3: sai uma casinha simples (não uma dupla)
    const { conta } = sortearConta('7-8', 4, [], fixo(0.9), evitar)
    expect(assinaturaDaCasinha(conta)).toBe(assinatura(30, '+', 70))
  })

  it('a casinha 5 + 5 = 10 tem a mesma assinatura que a conta 5 + 5', () => {
    expect(assinaturaDaCasinha(criarConta(5, 5, 'direita'))).toBe(assinatura(5, '+', 5))
  })
})

describe('opcoesDaConta', () => {
  it('4 números diferentes com a resposta; de 10 em 10 nos pares do 100', () => {
    for (const r of [0.1, 0.5, 0.9]) {
      const opcoes = opcoesDaConta(criarConta(30, 70, 'esquerda'), '7-8', 4, fixo(r))
      expect(opcoes).toHaveLength(4)
      expect(new Set(opcoes).size).toBe(4)
      expect(opcoes).toContain(30)
      opcoes.forEach((n) => expect(n % 10).toBe(0))
    }
  })

  it('opcoesDaResposta de 1 em 1 dá números perto da resposta', () => {
    const opcoes = opcoesDaResposta(7, 1, fixo(0.3))
    expect(opcoes).toContain(7)
    opcoes.forEach((n) => expect(Math.abs(n - 7)).toBeLessThanOrEqual(4))
  })
})

describe('dificuldade', () => {
  it('sobe com 3 certas seguidas e desce com um erro', () => {
    let p = { nivel: 0, certasSeguidas: 0, historico: [] }
    for (let i = 0; i < 3; i++) p = ajustarNivel('7-8', p, true)
    expect(p.nivel).toBe(1)
    expect(ajustarNivel('7-8', p, false).nivel).toBe(0)
  })

  it('o que está guardado no telemóvel é reparado (níveis que não existem são cortados)', () => {
    const texto = JSON.stringify({ nivel: 99, certasSeguidas: 1, historico: ['x'] })
    expect(repararProgresso('5-6', texto)).toEqual({ nivel: NIVEIS['5-6'].length - 1, certasSeguidas: 1, historico: ['x'] })
    expect(repararProgresso('5-6', null)).toEqual({ nivel: 0, certasSeguidas: 0, historico: [] })
  })
})

describe('casinha dupla (só no Difícil)', () => {
  it('1.º a − b = meio, 2.º meio + c = topo; as respostas por esta ordem', () => {
    expect(criarDupla(5, 2, 7)).toMatchObject({ tipo: 'dupla', meio: 3, topo: 10, respostas: [3, 10] })
  })

  it('não há duplas no Médio; no Difícil há em todos os níveis', () => {
    NIVEIS['5-6'].forEach((_, nivel) => expect(duplasPossiveis('5-6', nivel)).toEqual([]))
    NIVEIS['7-8'].forEach((_, nivel) => expect(duplasPossiveis('7-8', nivel).length).toBeGreaterThan(0))
  })

  it('os números são pelo menos 2 e ficam dentro dos limites do nível', () => {
    NIVEIS['7-8'].forEach(({ dupla }, nivel) => {
      duplasPossiveis('7-8', nivel).forEach((c) => {
        expect(Math.min(c.a, c.b, c.meio, c.c)).toBeGreaterThanOrEqual(2)
        expect(c.a).toBeLessThanOrEqual(dupla.primeiro)
        expect(c.topo).toBeLessThanOrEqual(dupla.topo)
      })
    })
  })

  it('no Difícil saem duplas 2 em cada 3 vezes (com o "acaso" abaixo de 2/3)', () => {
    expect(sortearConta('7-8', 0, [], fixo(0.2)).conta.tipo).toBe('dupla')
    expect(sortearConta('7-8', 0, [], fixo(0.9)).conta.tipo).toBeUndefined()
    expect(PARTE_DE_DUPLAS).toBeCloseTo(2 / 3)
  })

  it('a dupla tem duas assinaturas (a subtração e a soma) e evita as que já saíram', () => {
    expect(assinaturaDaCasinha(criarDupla(5, 2, 7))).toEqual([assinatura(5, '−', 2), assinatura(3, '+', 7)])
    // Já saiu "12 − 4": nenhuma dupla com essa subtração pode sair
    const evitar = [assinatura(12, '−', 4)]
    for (let i = 0; i < 30; i++) {
      const { conta } = sortearConta('7-8', 1, [], () => 0.1 + (i % 9) / 10 / 2, evitar)
      if (conta.tipo === 'dupla') expect(conta.a === 12 && conta.b === 4).toBe(false)
    }
  })
})
