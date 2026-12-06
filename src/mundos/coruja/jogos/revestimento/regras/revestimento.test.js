import { describe, expect, it } from 'vitest'
import { ANIMAIS, GRUPOS, NIVEIS, NOMES, TELHADOS, criarRonda } from './revestimento'

// Os nomes das imagens dos animais (sem a pasta e sem o .webp)
const IMAGENS = Object.keys(import.meta.glob(['../../../imagens/puzzle/*.webp', '../../../imagens/animais/*.webp'])).map((caminho) =>
  caminho.split('/').at(-1).replace('.webp', ''),
)

describe('pelo ou penas', () => {
  it('cada animal tem imagem e está num só grupo', () => {
    const todos = Object.values(ANIMAIS).flat()
    expect(new Set(todos).size).toBe(todos.length)
    for (const id of todos) {
      expect(IMAGENS, id).toContain(id)
      expect(NOMES[id], id).toBeTruthy()
    }
    for (const grupo of GRUPOS) expect(ANIMAIS[grupo.id].length).toBeGreaterThanOrEqual(6)
  })

  it('há casinhas de 2 e de 3 janelas com todas as cores de telhado', () => {
    const casinhas = Object.keys(import.meta.glob('../../../imagens/casinha_*.webp')).map((caminho) =>
      caminho.split('/').at(-1).replace('.webp', ''),
    )
    for (const janelas of [2, 3]) {
      for (const cor of TELHADOS) expect(casinhas).toContain(`casinha_${janelas}_${cor}`)
    }
    // Cores que cheguem para as casinhas de um tabuleiro
    expect(TELHADOS.length).toBeGreaterThanOrEqual(Math.max(...Object.values(NIVEIS).flatMap((n) => n.grupos.map((g) => g.length))))
  })

  it.each(Object.entries(NIVEIS))('no %s, cada tabuleiro tem os grupos e animais certos', (escalao, { grupos, porGrupo }) => {
    for (let vez = 0; vez < 8; vez++) {
      const ronda = criarRonda(escalao, [], Math.random, vez)
      expect(ronda.grupos.map((g) => g.id)).toEqual(grupos[vez % grupos.length])
      expect(ronda.grupos.length).toBeLessThanOrEqual(3) // nunca mais de 3 casinhas no ecrã
      expect(ronda.animais).toHaveLength(ronda.grupos.length * porGrupo)
      for (const grupo of ronda.grupos) {
        const doGrupo = ronda.animais.filter((a) => a.grupo === grupo.id)
        expect(doGrupo).toHaveLength(porGrupo)
        for (const a of doGrupo) expect(ANIMAIS[grupo.id]).toContain(a.id)
      }
    }
  })

  it('no Fácil, cada casinha tem um exemplo do seu grupo que não está nos cartões', () => {
    for (let i = 0; i < 30; i++) {
      const ronda = criarRonda('3-4')
      for (const grupo of ronda.grupos) {
        const exemplo = ronda.exemplos[grupo.id]
        expect(ANIMAIS[grupo.id]).toContain(exemplo)
        expect(ronda.animais.map((a) => a.id)).not.toContain(exemplo)
      }
    }
    expect(criarRonda('5-6').exemplos).toEqual({})
  })

  it('no Difícil, a cada tabuleiro sai um grupo e entra o que estava de fora', () => {
    const trios = NIVEIS['7-8'].grupos
    trios.forEach((trio, i) => {
      const seguinte = trios[(i + 1) % trios.length]
      expect(trio.filter((g) => !seguinte.includes(g))).toHaveLength(1)
    })
    expect(new Set(trios.flat())).toEqual(new Set(GRUPOS.map((g) => g.id)))
  })

  it('o tabuleiro seguinte não repete animais do anterior', () => {
    let recentes = []
    let anterior = []
    for (let i = 0; i < 30; i++) {
      const ronda = criarRonda('7-8', recentes, Math.random, i)
      const ids = ronda.animais.map((a) => a.id)
      for (const id of ids) expect(anterior).not.toContain(id)
      anterior = ids
      recentes = ronda.recentes
    }
  })
})
