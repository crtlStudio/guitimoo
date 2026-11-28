import { describe, expect, it } from 'vitest'
import { NIVEIS_LIGAR, chaveDasLigacoes, contaQueDa, criarLigacoes, saoPar } from './ligar'

const eNumero = (q) => q.mostra === 'numero' || q.mostra === 'conta'

describe('criarLigacoes', () => {
  it.each(Object.entries(NIVEIS_LIGAR))('no %s, cada coluna tem os quadrados certos, e cada par tem um número e uma quantidade', (escalao, nivel) => {
    for (let vez = 0; vez < 50; vez++) {
      const { esquerda, direita } = criarLigacoes(escalao)
      expect(esquerda).toHaveLength(nivel.pares)
      expect(direita).toHaveLength(nivel.pares)
      for (const q of esquerda) {
        const outro = direita.find((d) => d.par === q.par)
        expect(saoPar(q, outro)).toBe(true)
        expect(outro.numero).toBe(q.numero)
        expect(q.numero).toBeGreaterThanOrEqual(nivel.numeros[0])
        expect(q.numero).toBeLessThanOrEqual(nivel.numeros[1])
      }
      // Números e quantidades misturados em cada coluna
      expect(esquerda.some(eNumero)).toBe(true)
      expect(esquerda.some((q) => !eNumero(q))).toBe(true)
      // As contas: quantas o nível diz, e o par é sempre em desenhos
      const contas = [...esquerda, ...direita].filter((q) => q.mostra === 'conta')
      expect(contas.length).toBeLessThanOrEqual(nivel.contas[1])
      for (const q of contas) {
        const { a, b, sinal } = q.conta
        expect(sinal === '+' ? a + b : a - b).toBe(q.numero)
        expect([...esquerda, ...direita].find((o) => o.par === q.par && o !== q).mostra).toBe('desenhos')
      }
    }
  })

  it.each(Object.keys(NIVEIS_LIGAR))('no %s, a ronda seguinte nunca repete um número nem um desenho', (escalao) => {
    let antes = {}
    for (let vez = 0; vez < 40; vez++) {
      const ronda = criarLigacoes(escalao, Math.random, antes)
      const quadrados = [...ronda.esquerda, ...ronda.direita]
      const numeros = quadrados.map((q) => q.numero)
      const desenhos = quadrados.map((q) => q.desenho).filter(Boolean)
      expect(numeros.filter((n) => (antes.numeros ?? []).includes(n))).toEqual([])
      expect(desenhos.filter((d) => (antes.desenhos ?? []).includes(d))).toEqual([])
      antes = { numeros, desenhos }
    }
  })

  it('duas rondas seguidas nunca são iguais', () => {
    let antes = {}
    let chave = null
    for (let vez = 0; vez < 30; vez++) {
      const ronda = criarLigacoes('3-4', Math.random, antes)
      expect(chaveDasLigacoes(ronda)).not.toBe(chave)
      chave = chaveDasLigacoes(ronda)
      antes = { numeros: ronda.esquerda.map((q) => q.numero), desenhos: ronda.esquerda.map((q) => q.desenho) }
    }
  })
})

describe('contaQueDa', () => {
  it('dá sempre o resultado pedido, com números de 1 a 10', () => {
    for (let resultado = 2; resultado <= 10; resultado++) {
      for (let vez = 0; vez < 30; vez++) {
        const { a, b, sinal } = contaQueDa(resultado, true)
        expect(sinal === '+' ? a + b : a - b).toBe(resultado)
        expect(Math.min(a, b)).toBeGreaterThanOrEqual(1)
        expect(Math.max(a, b)).toBeLessThanOrEqual(10)
      }
    }
  })
})
