// ============================================================
// A "Casinha dos números" (dentro da Matemática, na Ilha do Sapo):
// um número em cima (o TODO) parte-se em dois em baixo (as PARTES).
//
//              ( 10 )
//             /      \
//          ( 5 )  +  ( __ )      5 + __ = 10
//
// Um dos três círculos está vazio e a criança toca no número certo, entre 4.
// Em todas as idades (no Fácil, muito fáceis: de 2 a 5).
//
// Só funções puras (sem ecrã), fáceis de testar. Cada conta é um objeto:
//   todo, esquerda, direita:  os três números (esquerda + direita = todo)
//   vazio:     o círculo vazio: 'esquerda', 'direita' ou 'todo'
//   resposta:  o número que falta
//   chave:     identificador da conta (para não a repetir), ex.: '10=5+5:direita'
//
// No Difícil há também a CASINHA DUPLA, com duas contas encadeadas:
//
//                 ( __ )            2.º: 3 + 7 = __   (a parte azul: só
//                /      \                              aparece depois de
//            ( __ )  +  ( 7 )                          acertar a 1.ª)
//           /      \
//        ( 5 )  −  ( 2 )             1.º: 5 − 2 = __
//
//   tipo: 'dupla'; a, b: a 1.ª conta (a − b = meio); c: o que se junta ao
//   meio (meio + c = topo); respostas: [meio, topo] (por esta ordem)
// ============================================================
import { ajustarNivelNaLista, opcoesDaResposta } from './cartao'
import { assinatura, diferencaBoa } from './contasDoJogo'

/** Quantas contas recentes não podem voltar a sair. */
export const HISTORICO = 8

/**
 * Os níveis de cada idade, do mais fácil para o mais difícil:
 * - todos: os números que podem estar em cima (o todo)
 * - passo: as partes são múltiplos deste número (ex.: 10 em 30 + 70 = 100)
 * - vazios: que círculo pode estar vazio
 * - dupla (só no Difícil): os limites da casinha dupla: o maior número da
 *   subtração (primeiro) e o maior número em cima (topo)
 */
export const NIVEIS = {
  // O Fácil: casinhas muito fáceis, de 2 a 5 (primeiro só falta a parte da direita)
  '3-4': [
    { todos: intervalo(2, 5), passo: 1, vazios: ['direita'] },
    { todos: intervalo(2, 5), passo: 1, vazios: ['esquerda', 'direita'] },
  ],
  '5-6': [
    { todos: intervalo(5, 10), passo: 1, vazios: ['esquerda', 'direita'] },
    { todos: intervalo(5, 10), passo: 1, vazios: ['esquerda', 'direita', 'todo'] },
  ],
  '7-8': [
    { todos: intervalo(10, 20), passo: 1, vazios: ['esquerda', 'direita'], dupla: { primeiro: 12, topo: 20 } },
    { todos: intervalo(10, 20), passo: 1, vazios: ['esquerda', 'direita', 'todo'], dupla: { primeiro: 20, topo: 20 } },
    // Os pares que fazem 10, 20, 50 e 100 (no 50 de 5 em 5; no 100 de 10 em 10)
    { todos: [10, 20], passo: 1, vazios: ['esquerda', 'direita'], dupla: { primeiro: 20, topo: 30 } },
    { todos: [50], passo: 5, vazios: ['esquerda', 'direita'], dupla: { primeiro: 20, topo: 30 } },
    { todos: [100], passo: 10, vazios: ['esquerda', 'direita'], dupla: { primeiro: 20, topo: 30 } },
  ],
}

/** Os números de `de` até `ate` (os dois incluídos). */
function intervalo(de, ate) {
  return Array.from({ length: ate - de + 1 }, (_, i) => de + i)
}

/** As idades em que há Casinha dos números (todas). */
export const IDADES_DA_CASINHA = Object.keys(NIVEIS)

/** As regras do nível (se o nível for inválido, usa o mais próximo). */
export function regrasDoNivel(escalao, nivel) {
  const niveis = NIVEIS[escalao] ?? NIVEIS['5-6']
  return niveis[Math.min(Math.max(nivel, 0), niveis.length - 1)]
}

/** Monta uma conta: `todo` partido em `esquerda` + `direita`, com o círculo `vazio` vazio. */
export function criarConta(esquerda, direita, vazio) {
  const todo = esquerda + direita
  const resposta = { esquerda, direita, todo }[vazio]
  return { todo, esquerda, direita, vazio, resposta, chave: `${todo}=${esquerda}+${direita}:${vazio}` }
}

/** TODAS as contas possíveis num nível. As partes são sempre pelo menos 1, e nunca têm mais de 10 de diferença. */
export function contasPossiveis(escalao, nivel) {
  const { todos, passo, vazios } = regrasDoNivel(escalao, nivel)
  const contas = []
  for (const todo of todos) {
    for (let esquerda = passo; todo - esquerda >= passo; esquerda += passo) {
      if (!diferencaBoa(esquerda, todo - esquerda)) continue
      for (const vazio of vazios) contas.push(criarConta(esquerda, todo - esquerda, vazio))
    }
  }
  return contas
}

/** No Difícil, a parte das casinhas que são duplas (2 em cada 3). */
export const PARTE_DE_DUPLAS = 2 / 3

/**
 * Monta uma casinha dupla: 1.º a − b = meio; 2.º meio + c = topo.
 * O círculo do meio e o de cima começam vazios (respostas, por esta ordem).
 */
export function criarDupla(a, b, c) {
  const meio = a - b
  const topo = meio + c
  return { tipo: 'dupla', a, b, meio, c, topo, respostas: [meio, topo], chave: `dupla:${a}-${b}+${c}` }
}

/** TODAS as casinhas duplas de um nível (nenhuma no Médio). Os números são pelo menos 2, e em cada conta nunca têm mais de 10 de diferença. */
export function duplasPossiveis(escalao, nivel) {
  const { dupla } = regrasDoNivel(escalao, nivel)
  if (!dupla) return []
  const duplas = []
  for (let a = 6; a <= dupla.primeiro; a++) {
    for (let b = 2; a - b >= 2; b++) {
      if (!diferencaBoa(a, b)) continue
      for (let c = 2; a - b + c <= dupla.topo; c++) if (diferencaBoa(a - b, c)) duplas.push(criarDupla(a, b, c))
    }
  }
  return duplas
}

/**
 * A assinatura de uma conta da casinha (ver contasDoJogo.js): a soma das
 * partes. A dupla tem duas (a subtração e a soma), numa lista.
 */
export function assinaturaDaCasinha(conta) {
  if (conta.tipo === 'dupla') return [assinatura(conta.a, '−', conta.b), assinatura(conta.meio, '+', conta.c)]
  return assinatura(conta.esquerda, '+', conta.direita)
}

/** Se alguma das assinaturas da conta está em `evitar` (já saiu neste jogo). */
const jaSaiu = (conta, evitar) => [assinaturaDaCasinha(conta)].flat().some((a) => evitar.includes(a))

/**
 * Sorteia uma conta do nível que NÃO esteja no histórico nem em `evitar`
 * (as que já saíram neste jogo, também na balança e no cartão). Se não houver
 * nenhuma assim, aceita qualquer uma exceto a última.
 * No Difícil, 2 em cada 3 vezes (PARTE_DE_DUPLAS) sai uma casinha dupla.
 * Devolve { conta, historico } (o histórico novo, já com esta conta).
 */
export function sortearConta(escalao, nivel, historico = [], aleatorio = Math.random, evitar = []) {
  const duplas = duplasPossiveis(escalao, nivel)
  const todas = duplas.length > 0 && aleatorio() < PARTE_DE_DUPLAS ? duplas : contasPossiveis(escalao, nivel)
  const novas = todas.filter((c) => !historico.includes(c.chave) && !jaSaiu(c, evitar))
  const fonte = novas.length > 0 ? novas : todas.filter((c) => c.chave !== historico.at(-1))
  const conta = fonte[Math.floor(aleatorio() * fonte.length)]
  return { conta, historico: [...historico, conta.chave].slice(-HISTORICO) }
}

/**
 * Os 4 números para escolher: a resposta e números perto dela, baralhados.
 * Nos pares do 50 e do 100, os números errados também são "redondos"
 * (de 5 em 5 ou de 10 em 10), para não se acertar só por isso.
 */
export function opcoesDaConta(conta, escalao, nivel, aleatorio = Math.random) {
  return opcoesDaResposta(conta.resposta, regrasDoNivel(escalao, nivel).passo, aleatorio)
}

/** Sobe com 3 certas seguidas e desce com um erro (como o cartão). */
export function ajustarNivel(escalao, progresso, certaAPrimeira) {
  return ajustarNivelNaLista((NIVEIS[escalao] ?? NIVEIS['5-6']).length, progresso, certaAPrimeira)
}
