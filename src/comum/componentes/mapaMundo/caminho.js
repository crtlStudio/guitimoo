// ============================================================
// Contas do caminho de pedras do mapa do mundo (sem ecrã).
//
// As pedras numeram-se pela ordem do caminho:
//   0 = a pedra do início (na água), 1 a 5 = as pedras dos níveis.
// ============================================================

/** Todas as pedras do mundo, pela ordem do caminho: [início, nível 1, ..., nível 5]. */
export function pedrasDoMundo(mundo) {
  return [mundo.inicio, ...mundo.niveis]
}

/**
 * As pedras por onde o sapo passa para ir da pedra `de` até à pedra `ate`,
 * uma de cada vez, SEM a pedra onde já está e COM a última.
 *   caminhoEntre(0, 3) → [1, 2, 3]
 *   caminhoEntre(4, 2) → [3, 2]   (também sabe descer)
 *   caminhoEntre(2, 2) → []       (já lá está)
 */
export function caminhoEntre(de, ate) {
  const passo = ate > de ? 1 : -1
  const pedras = []
  for (let i = de; i !== ate; i += passo) pedras.push(i + passo)
  return pedras
}

/**
 * Onde se desenha o sapo numa pedra, em % do palco:
 * - left/top: o ponto da pedra (o sapo fica centrado em x e com os pés em y)
 * - height: a altura do sapo = altura no início × o fator da pedra
 *   (as pedras lá de cima estão mais longe, por isso o sapo fica mais pequeno)
 */
export function lugarDoSapo(pedra, alturaNoInicio) {
  return {
    left: `${pedra.x}%`,
    top: `${pedra.y}%`,
    height: `${alturaNoInicio * pedra.fator}%`,
  }
}

/**
 * Lê a pedra onde o sapo deve aparecer ao voltar de um nível
 * (ex.: '/mundo/sapo?pedra=3'). Qualquer coisa estranha → null.
 */
export function pedraDoEndereco(texto, totalDePedras) {
  const n = Number(texto)
  return texto && Number.isInteger(n) && n >= 0 && n < totalDePedras ? n : null
}

/**
 * A imagem da mascote de costas numa pedra: se o nível (o `alvo`, ex.: o
 * canteiro) fica à direita dela e o mundo tem `mascoteDireita` (ex.: o Panda
 * com o regador na mão direita), é essa; senão, a `mascote`.
 */
export function imagemDeCostas(mundo, pedra) {
  const aDireita = Boolean(pedra?.alvo) && pedra.alvo.x > pedra.x
  return aDireita && mundo.mascoteDireita ? mundo.mascoteDireita : mundo.mascote
}
