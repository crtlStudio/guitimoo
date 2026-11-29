import { expect, it } from 'vitest'
import { porSair, sortearTipo } from './rodizio'

it('um jogo só volta a sair depois de saírem todos, e nunca seguido', () => {
  for (const tipos of [[...'abcdefghi'], [...'abcde'], ['a']]) {
    const saidos = []
    for (let i = 0; i < 40; i++) saidos.push(sortearTipo(saidos, Math.random, porSair(saidos, tipos)))
    const n = tipos.length
    for (let i = 0; i + n <= 40; i += n) expect(new Set(saidos.slice(i, i + n)).size).toBe(n)
    if (n > 1) saidos.slice(1).forEach((t, i) => expect(t).not.toBe(saidos[i]))
  }
})
