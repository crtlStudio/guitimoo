// ============================================================
// "Masculino e feminino": igual ao "Plural ou singular" (ver plural.js), com o
// masculino no lugar do singular e o feminino no do plural. Não existe no Fácil.
// `imagem` só vem quando a imagem não é a do masculino (BOI → VACA).
// ============================================================
import pares from '../../../dados/generos.json'
import { criarSorteio } from './plural'

export const GENEROS = pares.map(({ masculino, feminino, ...resto }) => ({ singular: masculino, plural: feminino, ...resto }))

// No máximo metade dos pares por ronda, para nenhum se repetir na seguinte
export const NIVEIS_DO_GENERO = {
  '5-6': { caixas: 2, linhas: 3 },
  '7-8': { caixas: 2, linhas: 4, variante: { caixas: 2, linhas: 4, deIcones: 4 } },
}

export const sortearGeneros = criarSorteio('genero', GENEROS, NIVEIS_DO_GENERO)
