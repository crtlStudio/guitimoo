// ============================================================
// Os níveis do mundo de cada mascote (o caminho de pedras).
//
// Cada nível junta as estrelas ganhas a jogá-lo (5 por cada resposta certa
// à primeira e 15 no fim de cada jogo, como em toda a app):
//   mascotes.sapo.estrelasDosNiveis = [100, 35, 0, 0, 0, 0, 0, 0, 0, 0]
//   (nível 1 completo, nível 2 com 35 estrelas, os outros ainda fechados)
//
// - Um nível está COMPLETO quando junta ESTRELAS_PARA_PASSAR (100).
// - Um nível está ABERTO se é o 1.º ou se o anterior está completo.
// - As estrelas nunca se perdem: um nível completo continua a juntar.
//
// Funções puras, como as do progresso.js: devolvem um progresso NOVO.
// Os níveis contam-se a partir de 1 (nível 1 = posição 0 da lista).
// ============================================================

/** Quantos níveis tem o mundo de cada mascote. */
export const NIVEIS_POR_MUNDO = 10

/** Quantas estrelas é preciso juntar num nível para abrir o seguinte. */
export const ESTRELAS_PARA_PASSAR = 100

/** A lista de quem ainda não jogou: 10 zeros. */
export function estrelasVazias() {
  return Array(NIVEIS_POR_MUNDO).fill(0)
}

/**
 * Aproveita o que estava guardado e devolve sempre uma lista válida de 10
 * números inteiros ≥ 0. Sem lista (progresso de antes dos mundos): tudo a 0.
 */
export function repararEstrelasDosNiveis(lista) {
  const certas = estrelasVazias()
  if (!Array.isArray(lista)) return certas
  return certas.map((_, i) => {
    const n = lista[i]
    return Number.isInteger(n) && n > 0 ? n : 0
  })
}

/** As estrelas de cada um dos 10 níveis de uma mascote, no perfil que está a jogar. */
export function estrelasDosNiveis(progresso, mascoteId) {
  const mascote = progresso.perfis[progresso.perfilAtivo].mascotes[mascoteId]
  return repararEstrelasDosNiveis(mascote?.estrelasDosNiveis)
}

/** Se o nível (1 a 10) já juntou as estrelas para passar. */
export function nivelEstaCompleto(estrelas, numero) {
  return (estrelas[numero - 1] ?? 0) >= ESTRELAS_PARA_PASSAR
}

/**
 * ⚠️ SÓ PARA TESTAR: com true, todos os níveis de todos os mundos estão
 * abertos (para experimentar os jogos sem ganhar as estrelas). Pôr false
 * antes de publicar a app! (Nos testes automáticos fica sempre desligado.)
 */
const TESTAR_TUDO_ABERTO = true

/** Se o nível (1 a 10) está aberto: é o 1.º, ou o anterior está completo. */
export function nivelEstaAberto(estrelas, numero) {
  if (numero < 1 || numero > NIVEIS_POR_MUNDO) return false
  if (TESTAR_TUDO_ABERTO && import.meta.env?.MODE !== 'test') return true
  return numero === 1 || nivelEstaCompleto(estrelas, numero - 1)
}

/**
 * O nível em que a criança está: o primeiro que ainda não está completo
 * (ou o último, se já os acabou todos).
 */
export function nivelAtual(estrelas) {
  for (let n = 1; n <= NIVEIS_POR_MUNDO; n++) {
    if (!nivelEstaCompleto(estrelas, n)) return n
  }
  return NIVEIS_POR_MUNDO
}

/**
 * Apaga as estrelas do nível `numero` (1 a 10) do mundo de uma mascote, e as
 * dos níveis a seguir: esses só abriram por causa deste (se ficassem, havia
 * níveis completos depois de um fechado). Os níveis de antes ficam como
 * estão. Ex.: apagar o 2 em [100, 100, 40, 0, 0] → [100, 0, 0, 0, 0].
 * Um número estranho não muda nada (devolve o mesmo progresso).
 * (O total ⭐ de todos os jogos não muda.)
 */
export function apagarNivel(progresso, mascoteId, numero) {
  if (!Number.isInteger(numero) || numero < 1 || numero > NIVEIS_POR_MUNDO) return progresso
  const atuais = estrelasDosNiveis(progresso, mascoteId)
  const copia = structuredClone(progresso)
  const mascote = copia.perfis[copia.perfilAtivo].mascotes[mascoteId]
  if (!mascote) return progresso
  mascote.estrelasDosNiveis = atuais.map((e, i) => (i < numero - 1 ? e : 0))
  return copia
}

/**
 * A criança ganhou `quantas` estrelas a jogar o nível `numero`: juntam-se às
 * desse nível (e, ao chegar às 100, o nível seguinte abre). Um nível fechado
 * ou números estranhos não mudam nada (devolve o mesmo progresso).
 */
export function somarEstrelasAoNivel(progresso, mascoteId, numero, quantas) {
  const atuais = estrelasDosNiveis(progresso, mascoteId)
  if (!nivelEstaAberto(atuais, numero) || !Number.isInteger(quantas) || quantas < 1) return progresso
  const copia = structuredClone(progresso)
  const novas = [...atuais]
  novas[numero - 1] += quantas
  copia.perfis[copia.perfilAtivo].mascotes[mascoteId].estrelasDosNiveis = novas
  return copia
}
