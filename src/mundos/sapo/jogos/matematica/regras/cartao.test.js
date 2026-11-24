import { describe, expect, it } from 'vitest'
import {
  HISTORICO,
  IDADES_DO_CARTAO,
  NIVEIS,
  OPCOES,
  ajustarNivel,
  contasPossiveis,
  criarConta,
  opcoesDaConta,
  partesDoCartao,
  sortearConta,
} from './cartao'
import { repararProgresso } from './memoriaDoCartao'

/** Um "aleatório" que devolve sempre o mesmo número (para os testes darem sempre igual). */
const fixo = (n) => () => n

describe('criarConta', () => {
  it('soma e subtração, com a resposta no sítio do vazio', () => {
    expect(criarConta(9, '+', 5, 'resultado')).toMatchObject({ resultado: 14, resposta: 14 })
    expect(criarConta(10, '+', 7, 'segundo')).toMatchObject({ resultado: 17, resposta: 7 })
    expect(criarConta(15, '−', 6, 'primeiro')).toMatchObject({ resultado: 9, resposta: 15 })
    expect(criarConta(8, '−', 3, 'resultado')).toMatchObject({ resultado: 5, resposta: 5 })
  })

  it('a chave distingue o sítio do vazio', () => {
    expect(criarConta(10, '+', 7, 'segundo').chave).not.toBe(criarConta(10, '+', 7, 'resultado').chave)
  })
})

describe('contasPossiveis', () => {
  it('só somas e subtrações (nunca multiplicações nem divisões), em todos os níveis', () => {
    for (const escalao of Object.keys(NIVEIS)) {
      NIVEIS[escalao].forEach((_, nivel) => {
        const contas = contasPossiveis(escalao, nivel)
        expect(contas.length).toBeGreaterThan(0)
        contas.forEach((c) => expect(['+', '−']).toContain(c.sinal))
      })
    }
  })

  it('todos os números são pelo menos 2 (nunca + 1 nem − 1), em todos os níveis', () => {
    for (const escalao of Object.keys(NIVEIS)) {
      NIVEIS[escalao].forEach((_, nivel) => {
        contasPossiveis(escalao, nivel).forEach((c) => {
          expect(c.a).toBeGreaterThanOrEqual(2)
          expect(c.b).toBeGreaterThanOrEqual(2)
          expect(c.resultado).toBeGreaterThanOrEqual(2)
        })
      })
    }
  })

  it('o maior número da conta fica entre o mínimo e o máximo do nível', () => {
    for (const escalao of Object.keys(NIVEIS)) {
      NIVEIS[escalao].forEach(({ minimo, maximo }, nivel) => {
        contasPossiveis(escalao, nivel).forEach((c) => {
          const maior = c.sinal === '+' ? c.resultado : c.a
          expect(maior).toBeGreaterThanOrEqual(minimo)
          expect(maior).toBeLessThanOrEqual(maximo)
        })
      })
    }
  })

  it('no Fácil (3–4) não há cartão: só no Médio e no Difícil', () => {
    expect(IDADES_DO_CARTAO).toEqual(['5-6', '7-8'])
  })

  it('5–6, 1.º nível: somas de 6 a 12, com o vazio no resultado ou no meio (mais difíceis do que a balança)', () => {
    const contas = contasPossiveis('5-6', 0)
    contas.forEach((c) => expect(c.sinal).toBe('+'))
    expect(new Set(contas.map((c) => c.vazio))).toEqual(new Set(['resultado', 'segundo']))
    expect(Math.max(...contas.map((c) => c.resultado))).toBe(12)
  })

  it('7–8: contas até 50, com o vazio também no início', () => {
    const ultimo = NIVEIS['7-8'].length - 1
    const contas = contasPossiveis('7-8', ultimo)
    expect(Math.max(...contas.map((c) => (c.sinal === '+' ? c.resultado : c.a)))).toBe(50)
    expect(new Set(contas.map((c) => c.vazio))).toEqual(new Set(['resultado', 'segundo', 'primeiro']))
  })
})

describe('sortearConta', () => {
  it('não repete as contas do histórico', () => {
    let historico = []
    const chaves = []
    for (let i = 0; i < HISTORICO; i++) {
      const sorteio = sortearConta('5-6', 1, historico, Math.random)
      chaves.push(sorteio.conta.chave)
      historico = sorteio.historico
    }
    expect(new Set(chaves).size).toBe(HISTORICO)
    expect(historico.length).toBeLessThanOrEqual(HISTORICO)
  })

  it('num nível com poucas contas, nunca sai a mesma duas vezes seguidas', () => {
    // 5–6 nível 0: poucas contas (somas até 6)
    let historico = []
    let anterior = null
    for (let i = 0; i < 20; i++) {
      const { conta, historico: novo } = sortearConta('5-6', 0, historico, Math.random)
      expect(conta.chave).not.toBe(anterior)
      anterior = conta.chave
      historico = novo
    }
  })
})

describe('opcoesDaConta', () => {
  it('4 números diferentes, todos ≥ 1, com a resposta lá dentro', () => {
    for (const r of [0.1, 0.5, 0.9]) {
      const conta = criarConta(1, '+', 1, 'resultado')
      const opcoes = opcoesDaConta(conta, fixo(r))
      expect(opcoes).toHaveLength(OPCOES)
      expect(new Set(opcoes).size).toBe(OPCOES)
      expect(opcoes).toContain(2)
      opcoes.forEach((n) => expect(n).toBeGreaterThanOrEqual(1))
    }
  })
})

describe('partesDoCartao', () => {
  it('10 + __ = 17: o vazio no 2.º número, que mostra a resposta quando está certo', () => {
    const conta = criarConta(10, '+', 7, 'segundo')
    expect(partesDoCartao(conta).map((p) => p.texto)).toEqual(['10', '+', '', '=', '17'])
    expect(partesDoCartao(conta).map((p) => p.vazio)).toEqual([false, false, true, false, false])
    expect(partesDoCartao(conta, true)[2].texto).toBe('7')
  })

  it('cada número com a sua cor; os sinais sem cor', () => {
    const cores = partesDoCartao(criarConta(9, '+', 5, 'resultado')).map((p) => p.cor)
    expect(cores).toEqual(['azul', null, 'verde', null, 'laranja'])
  })
})

describe('ajustarNivel', () => {
  const inicio = { nivel: 0, certasSeguidas: 0, historico: [] }

  it('sobe um nível com 3 certas seguidas à primeira', () => {
    let p = inicio
    for (let i = 0; i < 3; i++) p = ajustarNivel('5-6', p, true)
    expect(p).toMatchObject({ nivel: 1, certasSeguidas: 0 })
  })

  it('desce um nível com um erro, mas nunca abaixo do 0', () => {
    expect(ajustarNivel('5-6', { ...inicio, nivel: 2, certasSeguidas: 2 }, false)).toMatchObject({ nivel: 1, certasSeguidas: 0 })
    expect(ajustarNivel('5-6', inicio, false).nivel).toBe(0)
  })

  it('não passa do último nível', () => {
    const ultimo = NIVEIS['5-6'].length - 1
    let p = { ...inicio, nivel: ultimo }
    for (let i = 0; i < 6; i++) p = ajustarNivel('5-6', p, true)
    expect(p.nivel).toBe(ultimo)
  })
})

describe('repararProgresso (o que está guardado no telemóvel)', () => {
  it('sem nada ou estragado: começa do início', () => {
    expect(repararProgresso('5-6', null)).toEqual({ nivel: 0, certasSeguidas: 0, historico: [] })
    expect(repararProgresso('5-6', '{isto não é json')).toEqual({ nivel: 0, certasSeguidas: 0, historico: [] })
  })

  it('aproveita o que dá e corta níveis que não existem', () => {
    const texto = JSON.stringify({ nivel: 99, certasSeguidas: 2, historico: ['a', 3, 'b'] })
    expect(repararProgresso('5-6', texto)).toEqual({ nivel: NIVEIS['5-6'].length - 1, certasSeguidas: 2, historico: ['a', 'b'] })
  })
})
