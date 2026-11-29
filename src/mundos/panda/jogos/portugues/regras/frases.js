// ============================================================
// "Completa a frase": pôr as palavras que faltam (1 no Médio, 2 ou 3 no
// Difícil; no Fácil não existe). As frases estão em dados/frases.json, com as
// palavras que faltam entre [ ]; `mais` são as palavras a mais para escolher.
// Regra de ouro: em cada nível, nenhuma palavra existe em duas frases (o teste
// verifica), por isso, sem repetir a frase, também não se repetem as palavras.
// ============================================================
import frases from '../../../dados/frases.json'
import frasesPorOrdem from '../../../dados/frasesPorOrdem.json'
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { palavraNova } from './ultimasPalavras'

export const FRASES = frases

/** 'A [vaca] dá leite.' → { textos: ['A ', ' dá leite.'], faltam: ['vaca'] } */
export function dividirFrase(frase) {
  const partes = frase.split(/\[(.+?)\]/)
  return { textos: partes.filter((_, i) => i % 2 === 0), faltam: partes.filter((_, i) => i % 2 === 1) }
}

/** Sorteia uma ronda: { frase, textos, faltam, opcoes (as que faltam e as a mais, baralhadas) }. */
export async function sortearFrase(escalao) {
  const lista = FRASES[escalao] ?? FRASES['5-6']
  const frase = await palavraNova(`frases-${escalao}`, lista.map((f) => f.frase))
  const { textos, faltam } = dividirFrase(frase)
  const { mais } = lista.find((f) => f.frase === frase)
  return { frase, textos, faltam, opcoes: baralhar([...faltam, ...mais]) }
}

// ---------- "Ordena a frase" ----------
// As palavras todas baralhadas. A maiúscula e o ponto mostram a primeira e a
// última; nenhuma frase tem duas palavras iguais (o teste verifica).

export const FRASES_POR_ORDEM = frasesPorOrdem

/** Baralha as palavras, sem nunca ficarem já pela ordem certa. */
export function baralharPalavras(palavras, aleatorio = Math.random) {
  const baralhadas = baralhar(palavras, aleatorio)
  return baralhadas.join(' ') === palavras.join(' ') ? [...palavras].reverse() : baralhadas
}

/** Uma ronda como a do sortearFrase, mas em que faltam as palavras todas. */
export async function sortearOrdem(escalao) {
  const frase = await palavraNova(`ordena-${escalao}`, FRASES_POR_ORDEM[escalao] ?? FRASES_POR_ORDEM['3-4'])
  const faltam = frase.split(' ')
  return { frase, textos: faltam.map(() => ''), faltam, opcoes: baralharPalavras(faltam) }
}
