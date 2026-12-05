import { describe, expect, it } from 'vitest'
import { criarOrdenacao } from './ordenar'

describe('criarOrdenacao', () => {
  it('as fichas são a sequência sem o primeiro (já posto), baralhadas', () => {
    for (const escalao of ['3-4', '5-6', '7-8']) {
      for (let i = 0; i < 50; i++) {
        const { sequencia, fichas } = criarOrdenacao(escalao)
        expect(fichas).not.toContain(sequencia[0])
        expect([...fichas].sort((a, b) => a - b)).toEqual(sequencia.slice(1))
        expect(fichas).not.toEqual(sequencia.slice(1))
      }
    }
  })
})
