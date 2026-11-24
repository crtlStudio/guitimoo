import { beforeEach, describe, expect, it } from 'vitest'
import { criarConta as contaDaBalanca, sortearConta as sortearDaBalanca } from './contas'
import { criarConta as contaDoCartao, sortearConta as sortearDoCartao } from './cartao'
import {
  assinatura,
  assinaturaDaBalanca,
  assinaturaDoCartao,
  comecarJogo,
  contasUsadas,
  marcarComoUsada,
} from './contasDoJogo'

describe('assinaturas: a mesma conta tem sempre a mesma', () => {
  it('nas somas a ordem não conta; nas subtrações conta', () => {
    expect(assinatura(9, '+', 5)).toBe(assinatura(5, '+', 9))
    expect(assinatura(12, '−', 4)).not.toBe(assinatura(4, '−', 12))
  })

  it('a mesma conta na balança e no cartão, seja qual for o sítio do "?"', () => {
    expect(assinaturaDaBalanca(contaDaBalanca('soma', 9, 5))).toBe(assinaturaDoCartao(contaDoCartao(5, '+', 9, 'segundo')))
    expect(assinaturaDaBalanca(contaDaBalanca('subtracao', 12, 4))).toBe(assinaturaDoCartao(contaDoCartao(12, '−', 4, 'primeiro')))
  })

  it('na balança, "4 + ? = 9" é a soma 4 + 5', () => {
    expect(assinaturaDaBalanca(contaDaBalanca('falta', 4, 9))).toBe(assinatura(4, '+', 5))
  })
})

describe('as contas que já saíram neste jogo', () => {
  beforeEach(() => comecarJogo())

  it('começa vazia e junta cada conta uma só vez', () => {
    expect(contasUsadas()).toEqual([])
    marcarComoUsada('5+9')
    marcarComoUsada('5+9')
    marcarComoUsada('12−4')
    expect(contasUsadas()).toEqual(['5+9', '12−4'])
  })

  it('um jogo novo começa outra vez vazio', () => {
    marcarComoUsada('5+9')
    comecarJogo()
    expect(contasUsadas()).toEqual([])
  })
})

describe('os sorteios evitam as contas que já saíram', () => {
  it('o cartão nunca tira uma conta que já saiu na balança', () => {
    // Todas as somas do 1.º nível do cartão no Médio menos uma já "saíram"
    // (2 + 4 e 4 + 2 têm a mesma assinatura: o Set guarda cada uma só uma vez)
    const assinaturas = new Set()
    for (let total = 6; total <= 12; total++) for (let a = 2; total - a >= 2; a++) assinaturas.add(assinatura(a, '+', total - a))
    const evitar = [...assinaturas]
    const livre = evitar.pop() // esta ainda não saiu
    for (let i = 0; i < 20; i++) {
      const { conta } = sortearDoCartao('5-6', 0, [], Math.random, evitar)
      expect(assinaturaDoCartao(conta)).toBe(livre)
    }
  })

  it('a balança nunca tira uma conta que já saiu no cartão', () => {
    // Médio, 1.º nível da balança: somas de 2 a 5. Já saíram todas menos 2 + 3.
    const evitar = ['1+1', '1+2', '1+3', '2+2', '1+4']
    for (let i = 0; i < 20; i++) {
      const { conta } = sortearDaBalanca('5-6', 0, [], Math.random, evitar)
      expect(assinaturaDaBalanca(conta)).toBe('2+3')
    }
  })

  it('se já saíram todas, aceita repetir (o jogo nunca fica sem contas)', () => {
    const todas = ['1+1', '1+2', '1+3', '2+2', '1+4', '2+3']
    const { conta } = sortearDaBalanca('5-6', 0, [], Math.random, todas)
    expect(conta).toBeTruthy()
  })
})
