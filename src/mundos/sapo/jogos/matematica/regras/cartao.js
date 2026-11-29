// ============================================================
// O "Cartão das contas" (dentro da Matemática, na Ilha do Sapo):
// aparece um cartão com uma conta com um espaço vazio e a criança toca no
// número certo, entre 4:
//   9 + 5 = __     10 + __ = 17     __ − 6 = 9
//
// Só somas e subtrações, mais difíceis do que as da balança (números maiores
// e o espaço vazio também no meio e no início). As contas simples ficam para
// a balança. Não há multiplicações nem divisões.
//
// Só funções puras (sem ecrã), fáceis de testar. `aleatorio` dá números
// entre 0 e 1 (por omissão Math.random); nos testes passa-se uma fixa.
//
// Cada conta é um objeto:
//   a, sinal, b, resultado:  os números da conta (a sinal b = resultado)
//   vazio:     onde está o espaço vazio: 'primeiro', 'segundo' ou 'resultado'
//   resposta:  o número que falta (o que está no sítio do vazio)
//   chave:     identificador da conta (para não a repetir), ex.: '10+7=17:segundo'
// ============================================================
import { opcoesDeResposta } from './contas'
import { assinaturaDoCartao, diferencaBoa } from './contasDoJogo'

/** Quantos números aparecem para escolher. */
export const OPCOES = 4

/** Quantas contas recentes não podem voltar a sair. */
export const HISTORICO = 8

/** Quantas certas seguidas (à primeira) para subir um nível. */
export const SOBE_COM = 3

/**
 * Os níveis de cada idade, do mais fácil para o mais difícil:
 * - sinais: que contas podem sair ('+', '−')
 * - vazios: onde pode estar o espaço vazio
 * - minimo, maximo: entre que números fica o maior número da conta (o
 *   resultado numa soma, o 1.º número numa subtração). O mínimo tira as
 *   contas fáceis demais (essas são da balança).
 * - menor (opcional): o número mais pequeno que pode aparecer (por omissão 2)
 */
export const NIVEIS = {
  // O Fácil: contas muito fáceis, só de mais, até 5 (com o "?" no resultado)
  '3-4': [
    { sinais: ['+'], vazios: ['resultado'], minimo: 2, maximo: 4, menor: 1 },
    { sinais: ['+'], vazios: ['resultado'], minimo: 3, maximo: 5, menor: 1 },
  ],
  // A balança do Médio faz somas até 10 com o "?" no resultado
  '5-6': [
    { sinais: ['+'], vazios: ['resultado', 'segundo'], minimo: 6, maximo: 12 },
    { sinais: ['+', '−'], vazios: ['resultado', 'segundo'], minimo: 7, maximo: 15 },
    { sinais: ['+', '−'], vazios: ['resultado', 'segundo', 'primeiro'], minimo: 8, maximo: 20 },
  ],
  // A balança do Difícil faz somas e subtrações até 20
  '7-8': [
    { sinais: ['+', '−'], vazios: ['resultado', 'segundo'], minimo: 10, maximo: 30 },
    { sinais: ['+', '−'], vazios: ['resultado', 'segundo', 'primeiro'], minimo: 12, maximo: 50 },
    { sinais: ['+', '−'], vazios: ['resultado', 'segundo', 'primeiro'], minimo: 20, maximo: 50 },
  ],
}

/** As idades em que há Cartão das contas (todas). */
export const IDADES_DO_CARTAO = Object.keys(NIVEIS)

/** As regras do nível (se o nível for inválido, usa o mais próximo). */
export function regrasDoNivel(escalao, nivel) {
  const niveis = NIVEIS[escalao] ?? NIVEIS['5-6']
  return niveis[Math.min(Math.max(nivel, 0), niveis.length - 1)]
}

/** Monta uma conta: `a sinal b = resultado`, com o espaço vazio em `vazio`. */
export function criarConta(a, sinal, b, vazio) {
  const resultado = sinal === '+' ? a + b : a - b
  const resposta = { primeiro: a, segundo: b, resultado }[vazio]
  return { a, sinal, b, resultado, vazio, resposta, chave: `${a}${sinal}${b}=${resultado}:${vazio}` }
}

/**
 * TODAS as contas possíveis num nível. Todos os números são pelo menos 2
 * (nunca "+ 1" nem "− 1": são fáceis demais para o cartão; no Fácil, o
 * `menor` do nível deixa o 1), e os dois
 * números nunca têm mais de 10 de diferença (ver diferencaBoa).
 * O maior número da conta (o resultado numa soma, o 1.º número numa
 * subtração) fica entre o mínimo e o máximo do nível.
 */
export function contasPossiveis(escalao, nivel) {
  const { sinais, vazios, minimo, maximo, menor = 2 } = regrasDoNivel(escalao, nivel)
  const pares = []
  if (sinais.includes('+')) {
    for (let total = minimo; total <= maximo; total++) for (let a = menor; total - a >= menor; a++) if (diferencaBoa(a, total - a)) pares.push([a, '+', total - a])
  }
  if (sinais.includes('−')) {
    for (let a = minimo; a <= maximo; a++) for (let b = menor; a - b >= menor; b++) if (diferencaBoa(a, b)) pares.push([a, '−', b])
  }
  return pares.flatMap(([a, sinal, b]) => vazios.map((vazio) => criarConta(a, sinal, b, vazio)))
}

/**
 * Sorteia uma conta do nível que NÃO esteja no histórico (as últimas que
 * saíram neste cartão) nem em `evitar` (as assinaturas das contas que já
 * saíram neste jogo, também na balança: ver contasDoJogo.js). Se não houver
 * nenhuma assim, aceita qualquer uma exceto a última.
 * Devolve { conta, historico } (o histórico novo, já com esta conta).
 */
export function sortearConta(escalao, nivel, historico = [], aleatorio = Math.random, evitar = []) {
  const todas = contasPossiveis(escalao, nivel)
  const novas = todas.filter((c) => !historico.includes(c.chave) && !evitar.includes(assinaturaDoCartao(c)))
  const fonte = novas.length > 0 ? novas : todas.filter((c) => c.chave !== historico.at(-1))
  const conta = fonte[Math.floor(aleatorio() * fonte.length)]
  return { conta, historico: [...historico, conta.chave].slice(-HISTORICO) }
}

/** Os 4 números para escolher: a resposta e números perto dela, baralhados. */
export function opcoesDaConta(conta, aleatorio = Math.random) {
  return opcoesDaResposta(conta.resposta, 1, aleatorio)
}

/**
 * Os 4 números para escolher (também os usa a Casinha dos números): a
 * resposta e números perto dela, de `passo` em `passo`, baralhados.
 *   opcoesDaResposta(7, 1)  → ex.: [8, 7, 5, 6]
 *   opcoesDaResposta(30, 10) → ex.: [40, 20, 30, 50]
 * Nunca há repetidos nem números menores do que o passo.
 */
export function opcoesDaResposta(resposta, passo = 1, aleatorio = Math.random) {
  return opcoesDeResposta(resposta / passo, OPCOES, aleatorio).map((n) => n * passo)
}

/**
 * As partes do cartão, pela ordem: [{ texto, cor, vazio }].
 * O 1.º número a azul, o 2.º a verde e o resultado a laranja; o espaço
 * vazio fica com `vazio: true` (e mostra a resposta quando já está certo).
 *   10 + __ = 17  →  10 azul, +, [vazio], =, 17 laranja
 */
export function partesDoCartao(conta, mostrarResposta = false) {
  const numero = (sitio, valor, cor) => {
    const eVazio = conta.vazio === sitio
    return { texto: eVazio && !mostrarResposta ? '' : String(valor), cor, vazio: eVazio }
  }
  const sinal = (texto) => ({ texto, cor: null, vazio: false })
  return [
    numero('primeiro', conta.a, 'azul'),
    sinal(conta.sinal),
    numero('segundo', conta.b, 'verde'),
    sinal('='),
    numero('resultado', conta.resultado, 'laranja'),
  ]
}

/**
 * A dificuldade: { nivel, certasSeguidas, historico }.
 * - certa à primeira: mais uma seguida; com SOBE_COM seguidas, sobe um nível
 * - com algum erro: desce um nível (e as seguidas voltam a 0)
 */
export function ajustarNivel(escalao, progresso, certaAPrimeira) {
  return ajustarNivelNaLista((NIVEIS[escalao] ?? NIVEIS['5-6']).length, progresso, certaAPrimeira)
}

/**
 * O mesmo, para uma lista de `quantos` níveis (também o usa a Casinha dos
 * números): sobe com SOBE_COM certas seguidas, desce com um erro.
 */
export function ajustarNivelNaLista(quantos, progresso, certaAPrimeira) {
  const ultimo = quantos - 1
  if (!certaAPrimeira) return { ...progresso, nivel: Math.max(0, progresso.nivel - 1), certasSeguidas: 0 }
  const certasSeguidas = progresso.certasSeguidas + 1
  if (certasSeguidas >= SOBE_COM && progresso.nivel < ultimo) {
    return { ...progresso, nivel: progresso.nivel + 1, certasSeguidas: 0 }
  }
  return { ...progresso, certasSeguidas }
}
