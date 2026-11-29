// ============================================================
// Liga as colunas (nível 4 da Ilha do Sapo): duas colunas de quadrados.
// Cada número tem o seu par do outro lado: o mesmo número em desenhos
// (ex.: o 3 e 3 cãezinhos) ou em cubinhos. Alguns números aparecem como
// uma conta (ex.: 3 + 2 =), e o par é o resultado em desenhos. A criança liga cada par com o
// dedo, de uma coluna para a outra.
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'
import { CORES, TEMAS_DE_ICONES } from './logica'
import { CORES_DOS_NUMEROS } from './encontrar'

/**
 * Em cada faixa etária:
 * - pares: quantos quadrados tem cada coluna (= quantos pares há para ligar)
 * - numeros: de onde vêm os números [mínimo, máximo]
 * - contas: quantos pares mostram uma conta em vez do número [mínimo, máximo]
 * - menos: se também há contas de menos (senão, só de mais)
 */
export const NIVEIS_LIGAR = {
  '3-4': { pares: 3, numeros: [1, 6], contas: [0, 0], menos: false },
  '5-6': { pares: 4, numeros: [1, 8], contas: [1, 2], menos: false },
  '7-8': { pares: 6, numeros: [1, 12], contas: [2, 3], menos: true },
}
// (Cada intervalo tem pelo menos o dobro dos números de uma ronda: assim a
// ronda seguinte tem sempre números todos diferentes — a regra de ouro.)

/** A conta maior que pode aparecer numa conta de menos (ex.: 10 − 3). */
const MAIOR_NUMERO_DA_CONTA = 10

/**
 * Uma conta cujo resultado é `resultado` (2 ou mais): de mais (a + b, os dois
 * pelo menos 1) ou, com `menos`, às vezes de menos (a − b, com a até 10).
 * Devolve { a, b, sinal: '+' | '−' }.
 */
export function contaQueDa(resultado, menos, aleatorio = Math.random) {
  const podeMenos = menos && resultado < MAIOR_NUMERO_DA_CONTA
  if (podeMenos && aleatorio() < 0.5) {
    const b = 1 + Math.floor(aleatorio() * Math.min(5, MAIOR_NUMERO_DA_CONTA - resultado))
    return { a: resultado + b, b, sinal: '−' }
  }
  const a = 1 + Math.floor(aleatorio() * (resultado - 1))
  return { a, b: resultado - a, sinal: '+' }
}

/** O texto de uma conta, ex.: '3 + 2 ='. */
export const textoDaConta = ({ a, b, sinal }) => `${a} ${sinal} ${b} =`

/** Os desenhos que podem servir para mostrar uma quantidade (os das Sequências). */
const ICONES = [...new Set(Object.values(TEMAS_DE_ICONES).flat())]

/**
 * Escolhe `quantos` números diferentes em [min, max]: primeiro os que NÃO
 * saíram da vez anterior (a regra de ouro), e só depois, se faltarem, os
 * outros.
 */
function escolherNumeros(quantos, [min, max], aleatorio, antes = []) {
  const todos = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const novos = baralhar(todos.filter((n) => !antes.includes(n)), aleatorio)
  const velhos = baralhar(todos.filter((n) => antes.includes(n)), aleatorio)
  return [...novos, ...velhos].slice(0, quantos)
}

/**
 * Uma ronda do "Liga as colunas".
 * `antes` (opcional): { numeros, desenhos } da vez anterior, para a ronda
 * nova ter outros números e outros desenhos.
 * `opcoes` (opcional):
 * - pares: quantos pares, em vez dos do nível (ex.: o Junta as peças)
 * - contas: 'nivel' (as do nível, por omissão), 'nenhuma' (só números e
 *   quantidades) ou 'todas' (todos os números são contas; no Fácil, que não
 *   tem contas, ficam números)
 *
 * Devolve { esquerda, direita, pares }: cada coluna é uma lista de
 * quadrados { par, numero, mostra: 'numero' | 'conta' | 'desenhos' | 'cubos',
 * conta?, desenho?, cor }. Os dois quadrados do mesmo par têm o mesmo `par`:
 * um mostra o número (ou uma conta que dá esse número) e o outro a
 * quantidade (a de uma conta é sempre em desenhos). Em cada coluna há números e
 * quantidades misturados, e nenhum par fica mesmo à frente do seu.
 */
export function criarLigacoes(escalao, aleatorio = Math.random, antes = {}, { pares = null, contas = 'nivel' } = {}) {
  const nivel = { ...(NIVEIS_LIGAR[escalao] ?? NIVEIS_LIGAR['3-4']), ...(pares ? { pares } : {}) }
  const soContas = contas === 'todas' && nivel.contas[1] > 0
  // Só contas: os números começam no 2 (o 1 não se faz com uma conta de mais),
  // e há números que cheguem para a ronda seguinte não repetir nenhum
  const primeiro = Math.max(2, nivel.numeros[0])
  const intervalo = soContas ? [primeiro, Math.max(nivel.numeros[1], primeiro + 2 * nivel.pares - 1)] : nivel.numeros
  const numeros = escolherNumeros(nivel.pares, intervalo, aleatorio, antes.numeros)

  // Os desenhos: cada par com um diferente, primeiro os que não saíram antes
  const desenhosNovos = baralhar(ICONES.filter((d) => !(antes.desenhos ?? []).includes(d)), aleatorio)
  const coresDosCubos = baralhar(CORES, aleatorio)
  const coresDosNumeros = baralhar(CORES_DOS_NUMEROS, aleatorio)

  // Que pares mostram uma conta (só números de 2 para cima: 1 não se faz com uma conta de mais)
  const [minimo, maximo] = contas === 'nenhuma' ? [0, 0] : soContas ? [nivel.pares, nivel.pares] : nivel.contas
  const quantasContas = minimo + Math.floor(aleatorio() * (maximo - minimo + 1))
  const comConta = new Set(
    baralhar(numeros.map((n, par) => (n >= 2 ? par : null)).filter((par) => par !== null), aleatorio).slice(0, quantasContas),
  )

  // De que lado fica o número de cada par: metade à esquerda, metade à direita
  const ladosDoNumero = baralhar(
    numeros.map((_, i) => (i < Math.ceil(numeros.length / 2) ? 'esquerda' : 'direita')),
    aleatorio,
  )

  let cubos = 0
  const esquerda = []
  const direita = []
  numeros.forEach((numero, par) => {
    // A quantidade: em cubinhos (1 em cada 3, mais ou menos) ou em desenhos
    const conta = comConta.has(par) ? contaQueDa(numero, nivel.menos, aleatorio) : null
    const emCubos = !conta && cubos < Math.ceil(numeros.length / 3) && aleatorio() < 0.35
    const quantidade = emCubos
      ? { par, numero, mostra: 'cubos', cor: coresDosCubos[cubos++ % coresDosCubos.length] }
      : { par, numero, mostra: 'desenhos', desenho: desenhosNovos[par % desenhosNovos.length] }
    const cor = coresDosNumeros[par % coresDosNumeros.length]
    const doNumero = conta ? { par, numero, mostra: 'conta', conta, cor } : { par, numero, mostra: 'numero', cor }
    if (ladosDoNumero[par] === 'esquerda') {
      esquerda.push(doNumero)
      direita.push(quantidade)
    } else {
      esquerda.push(quantidade)
      direita.push(doNumero)
    }
  })

  // Baralha as duas colunas; nenhum par fica mesmo à frente do seu (assim as linhas cruzam-se)
  const colunaEsquerda = baralhar(esquerda, aleatorio)
  let colunaDireita = baralhar(direita, aleatorio)
  for (let tentativa = 0; tentativa < 30 && colunaDireita.some((q, i) => q.par === colunaEsquerda[i].par); tentativa++) {
    colunaDireita = baralhar(direita, aleatorio)
  }

  return { esquerda: colunaEsquerda, direita: colunaDireita, pares: numeros.length }
}

/** A chave de uma ronda (para a regra de ouro: a seguinte nunca é igual). */
export function chaveDasLigacoes({ esquerda, direita }) {
  const quadrado = (q) => `${q.numero}${q.mostra[0]}${q.conta ? textoDaConta(q.conta) : ''}${q.desenho ?? q.cor ?? ''}`
  return `${esquerda.map(quadrado).join(',')}|${direita.map(quadrado).join(',')}`
}

/** Se o quadrado `a` e o quadrado `b` são um par (o mesmo número, um de cada coluna). */
export function saoPar(a, b) {
  return a.par === b.par && a.mostra !== b.mostra
}

/**
 * A regra de ouro, partilhada pelos dois jogos do nível 4 (Liga as colunas e
 * Junta as peças): o que saiu na ronda anterior (enquanto a app está aberta,
 * também no "Jogar outra vez"). A ronda seguinte nunca repete um número, uma
 * conta (o resultado é outro) nem um desenho.
 */
let anterior = { numeros: [], desenhos: [], chave: null }

/** O que saiu na ronda anterior: { numeros, desenhos, chave } (para passar como `antes`). */
export function rondaAnterior() {
  return anterior
}

/** Guarda a ronda que vai sair agora (as duas colunas, como as devolve criarLigacoes). */
export function lembrarRonda(ronda) {
  const quadrados = [...ronda.esquerda, ...ronda.direita]
  anterior = {
    numeros: [...new Set(quadrados.map((q) => q.numero))],
    desenhos: quadrados.map((q) => q.desenho).filter(Boolean),
    chave: chaveDasLigacoes(ronda),
  }
}

/**
 * Uma ronda nova, sempre diferente da anterior: `criar(antes)` cria-a (ex.:
 * com criarLigacoes). Não fica guardada: o jogo chama lembrarRonda quando
 * ela aparece no ecrã (num useEffect: em desenvolvimento, o React cria o
 * estado duas vezes e só uma aparece).
 */
export function novaRonda(criar) {
  const antes = rondaAnterior()
  let ronda = criar(antes)
  for (let i = 0; i < 20 && chaveDasLigacoes(ronda.ligacoes ?? ronda) === antes.chave; i++) ronda = criar(antes)
  return ronda
}
