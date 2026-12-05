// ============================================================
// "Completa a palavra": a palavra é um puzzle (uma peça por letra) com peças em
// falta (TRANSPORTE → T_ANS_O__E); as peças soltas estão num monte, umas em cima das outras.
// TUDO o que se pode afinar está em NIVEIS_DAS_FALHAS.
// ============================================================
import palavrasFaceis from '../../../dados/palavras.json'
import palavras from '../../../dados/palavrasComFalhas.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'

// (sem K, W e Y, raras em português)
const LETRAS = 'ABCDEFGHIJLMNOPQRSTUVXZ'

/**
 * - lista: as palavras que podem sair
 * - falhas: quantas letras faltam
 * - pecas: quantas peças soltas há (as certas + as outras)
 * - lado: o tamanho de cada peça, em cqw
 */
export const NIVEIS_DAS_FALHAS = {
  '3-4': { lista: palavrasFaceis['3-4'], falhas: 1, pecas: 6, lado: 9 },
  '5-6': { lista: palavras['5-6'], falhas: 3, pecas: 12, lado: 8.4 },
  '7-8': { lista: palavras['7-8'], falhas: 5, pecas: 18, lado: 7 },
}

/** A zona do monte, em cqw (o ecrã tem 100 × 56,25): as peças ficam lá dentro. */
export const ZONA = { x: 4, y: 32, largura: 90, altura: 23 }

/**
 * Os lugares das letras em falta: nunca a primeira letra, nunca uma letra com
 * acento ou cedilha, e nunca mais de 2 seguidas (ex.: TRANSP__TE).
 */
export function escolherFalhas(palavra, quantas, aleatorio = Math.random) {
  // Ao calhas pode não se chegar às que se quer (ex.: em AMBULÂNCIA): tenta outra vez
  let falhas = []
  for (let vez = 0; vez < 100 && falhas.length < quantas; vez++) falhas = tentarFalhas(palavra, quantas, aleatorio)
  return falhas
}

function tentarFalhas(palavra, quantas, aleatorio) {
  const possiveis = [...palavra].map((_, i) => i).filter((i) => i > 0 && LETRAS.includes(palavra[i]))
  const falhas = new Set()
  for (const i of baralhar(possiveis, aleatorio)) {
    if (falhas.size === quantas) break
    const tem = (n) => falhas.has(n)
    const tresSeguidas = (tem(i - 1) && tem(i - 2)) || (tem(i - 1) && tem(i + 1)) || (tem(i + 1) && tem(i + 2))
    if (!tresSeguidas) falhas.add(i)
  }
  return [...falhas].sort((a, b) => a - b)
}

const dentro = (v, inicio, tamanho, lado) => Math.min(Math.max(v, inicio + lado / 2), inicio + tamanho - lado / 2)

/** Um sítio (o centro da peça) ao calhas na zona ou, com `perto`, quase por cima dessa peça. */
function sitio(lado, aleatorio, perto = null) {
  const desvio = () => (aleatorio() - 0.5) * 0.6 * lado
  const x = perto ? perto.x + desvio() : ZONA.x + aleatorio() * ZONA.largura
  const y = perto ? perto.y + desvio() : ZONA.y + aleatorio() * ZONA.altura
  return {
    x: dentro(x, ZONA.x, ZONA.largura, lado),
    y: dentro(y, ZONA.y, ZONA.altura, lado),
    inclinacao: Math.round((aleatorio() - 0.5) * 50),
  }
}

/**
 * Uma ronda: { palavra, emoji, lado, falhas: [lugares], pecas: [{ id, letra,
 * cor, x, y, inclinacao }] }. As peças vêm de baixo para cima: as certas estão
 * no fundo do monte, cada uma com outra peça quase por cima. As letras a mais
 * não existem na palavra. `cor` (0 a 5) é ao calhas: não dá pistas.
 */
export function criarRondaFalhas({ palavra, emoji }, escalao, aleatorio = Math.random) {
  const nivel = NIVEIS_DAS_FALHAS[escalao] ?? NIVEIS_DAS_FALHAS['5-6']
  const { lado } = nivel
  const falhas = escolherFalhas(palavra, nivel.falhas, aleatorio)
  const semAcentos = palavra.normalize('NFD')
  const aMais = baralhar([...LETRAS].filter((l) => !semAcentos.includes(l)), aleatorio)
  const pecas = falhas.map((i) => ({ letra: palavra[i], ...sitio(lado, aleatorio) }))
  for (let n = 0; pecas.length < nivel.pecas; n++) {
    pecas.push({ letra: aMais[n % aMais.length], ...sitio(lado, aleatorio, n < falhas.length ? pecas[n] : null) })
  }
  return { palavra, emoji, lado, falhas, pecas: pecas.map((p, id) => ({ id, cor: Math.floor(aleatorio() * 6), ...p })) }
}
