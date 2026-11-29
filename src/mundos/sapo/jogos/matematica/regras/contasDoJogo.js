// ============================================================
// As contas que já saíram neste jogo de Matemática, na balança e no Cartão
// das contas juntos: assim a mesma conta não se repete durante o jogo,
// nem de um mini-jogo para o outro.
//
// Para saber se é "a mesma conta", cada conta tem uma ASSINATURA, igual
// seja qual for o jogo e o sítio do "?":
//   9 + 5 = ?  (balança)   9 + __ = 14  (cartão)   5 + 9 = __   → '5+9'
//   4 + ? = 9  (balança: quanto falta)            4 + 5 = __     → '4+5'
//   12 − 4 = ? (balança)   __ − 4 = 8  (cartão)                  → '12−4'
// Nas somas a ordem não conta (5 + 9 é a mesma conta que 9 + 5).
//
// A lista começa vazia quando a página da Matemática abre (comecarJogo).
// ============================================================

/**
 * A diferença máxima entre os dois números de uma conta (em todos os jogos
 * de contas da Ilha): nunca contas como 2 + 15 ou 45 − 3.
 */
export const DIFERENCA_MAXIMA = 10

/** Se os dois números de uma conta não estão longe demais um do outro (ver DIFERENCA_MAXIMA). */
export const diferencaBoa = (a, b) => Math.abs(a - b) <= DIFERENCA_MAXIMA

/** A assinatura de uma conta `a sinal b` (ver em cima). */
export function assinatura(a, sinal, b) {
  if (sinal === '+') return `${Math.min(a, b)}+${Math.max(a, b)}`
  return `${a}${sinal}${b}`
}

/** A assinatura de uma conta da balança (contas.js). */
export function assinaturaDaBalanca(conta) {
  switch (conta.tipo) {
    case 'soma':
      return assinatura(conta.a, '+', conta.b)
    case 'subtracao':
      return assinatura(conta.a, '−', conta.b)
    case 'falta': // a + ? = b é a soma a + (b − a)
      return assinatura(conta.a, '+', conta.b - conta.a)
    default: // 'contar' (3–4): só o número
      return `contar:${conta.a}`
  }
}

/** A assinatura de uma conta do Cartão das contas (cartao.js). */
export function assinaturaDoCartao(conta) {
  return assinatura(conta.a, conta.sinal, conta.b)
}

// ---------------- A regra de ouro: o resultado nunca se repete seguido ----------------

/**
 * A resposta da última conta que saiu (em qualquer jogo de contas: balança,
 * cartão ou casinha), enquanto a app está aberta. A conta seguinte nunca tem
 * a mesma resposta (ex.: depois de 2 + 3 não sai 4 + 1).
 */
let ultimaResposta = null

/** A resposta de uma conta (na casinha dupla, a última das duas). */
export const respostaDe = (conta) => conta.resposta ?? conta.respostas?.at(-1) ?? null

/**
 * Sorteia com `sortear()` (que devolve { conta, ... }) até a resposta ser
 * diferente da da conta anterior (no máximo 20 vezes), e lembra-se dela.
 */
export function sortearSemRepetirResposta(sortear) {
  let sorteio = sortear()
  for (let i = 1; i < 20 && respostaDe(sorteio.conta) === ultimaResposta; i++) sorteio = sortear()
  ultimaResposta = respostaDe(sorteio.conta)
  return sorteio
}

// ---------------- As que já saíram neste jogo ----------------

let usadas = []

/** Começa um jogo de Matemática novo: ainda não saiu nenhuma conta. */
export function comecarJogo() {
  usadas = []
}

/** As assinaturas das contas que já saíram neste jogo. */
export function contasUsadas() {
  return usadas
}

/** Junta uma conta (a sua assinatura) às que já saíram. */
export function marcarComoUsada(assinaturaDaConta) {
  if (!usadas.includes(assinaturaDaConta)) usadas = [...usadas, assinaturaDaConta]
}
