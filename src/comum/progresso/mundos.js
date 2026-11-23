// ============================================================
// Os níveis do mundo de cada mascote (o caminho de pedras).
//
// Cada mascote guarda as estrelas dos seus 5 níveis numa lista:
//   mascotes.sapo.estrelasDosNiveis = [3, 1, 0, 0, 0]
//   (nível 1 com 3 estrelas, nível 2 com 1, os outros por fazer)
//
// - Um nível está COMPLETO se tem pelo menos 1 estrela.
// - Um nível está ABERTO se é o 1.º ou se o anterior está completo.
// - Repetir um nível guarda a melhor pontuação (nunca se perde nada).
//
// Funções puras, como as do progresso.js: devolvem um progresso NOVO.
// Os níveis contam-se a partir de 1 (nível 1 = posição 0 da lista).
// ============================================================

/** Quantos níveis tem o mundo de cada mascote. */
export const NIVEIS_POR_MUNDO = 5

/** O máximo de estrelas de um nível. */
export const MAXIMO_ESTRELAS = 3

/** A lista de quem ainda não jogou: [0, 0, 0, 0, 0]. */
export function estrelasVazias() {
  return Array(NIVEIS_POR_MUNDO).fill(0)
}

/**
 * Aproveita o que estava guardado e devolve sempre uma lista válida de 5
 * números entre 0 e 3. Sem lista (progresso de antes dos mundos): tudo a 0.
 */
export function repararEstrelasDosNiveis(lista) {
  const certas = estrelasVazias()
  if (!Array.isArray(lista)) return certas
  return certas.map((_, i) => {
    const n = lista[i]
    return Number.isInteger(n) && n > 0 ? Math.min(n, MAXIMO_ESTRELAS) : 0
  })
}

/** As estrelas dos 5 níveis de uma mascote, no perfil que está a jogar. */
export function estrelasDosNiveis(progresso, mascoteId) {
  const mascote = progresso.perfis[progresso.perfilAtivo].mascotes[mascoteId]
  return repararEstrelasDosNiveis(mascote?.estrelasDosNiveis)
}

/** Se o nível (1 a 5) está aberto: é o 1.º, ou o anterior já tem estrelas. */
export function nivelEstaAberto(estrelas, numero) {
  if (numero < 1 || numero > NIVEIS_POR_MUNDO) return false
  return numero === 1 || estrelas[numero - 2] > 0
}

/**
 * A criança acabou um nível com `quantas` estrelas (1 a 3). Fica guardada a
 * melhor pontuação desse nível, e assim o nível seguinte abre. Um nível
 * fechado ou um número estranho não muda nada (devolve o mesmo progresso).
 */
export function completarNivel(progresso, mascoteId, numero, quantas) {
  const atuais = estrelasDosNiveis(progresso, mascoteId)
  if (!nivelEstaAberto(atuais, numero) || !Number.isInteger(quantas) || quantas < 1) return progresso
  const melhor = Math.max(atuais[numero - 1], Math.min(quantas, MAXIMO_ESTRELAS))
  if (melhor === atuais[numero - 1]) return progresso
  const copia = structuredClone(progresso)
  const novas = [...atuais]
  novas[numero - 1] = melhor
  copia.perfis[copia.perfilAtivo].mascotes[mascoteId].estrelasDosNiveis = novas
  return copia
}
