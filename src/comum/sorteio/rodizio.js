// ============================================================
// Os jogos dentro da Matemática entram ao calhas, um em cada pergunta:
// ora uma conta na balança, ora lógica, ora quantidades.
// ============================================================

/** Os jogos que podem sair, por esta ordem (o primeiro é o da balança). */
export const TIPOS = ['balanca', 'logica', 'quantidades']

/** Nunca sai o mesmo jogo mais do que estas vezes seguidas (1 = nunca repete). */
export const MAXIMO_SEGUIDAS = 1

/**
 * O último jogo sorteado, de qualquer jogo anterior: assim a 1.ª pergunta
 * de um jogo novo ("Jogar outra vez") também não repete a última do anterior.
 */
let ultimoSorteado = null

/** Os jogos que ainda não saíram nesta volta (só depois de saírem todos é que começa outra). */
export function porSair(anteriores, tipos) {
  const destaVolta = anteriores.slice(anteriores.length - (anteriores.length % tipos.length))
  return tipos.filter((t) => !destaVolta.includes(t))
}

/**
 * Sorteia o jogo da pergunta seguinte. `anteriores` são os que já saíram,
 * do mais antigo para o mais recente (ex.: ['balanca', 'logica']).
 * Ao calhas, mas sem repetir o mesmo mais de MAXIMO_SEGUIDAS vezes seguidas.
 * Sem anteriores (jogo novo), conta o último sorteado no jogo de antes.
 */
export function sortearTipo(anteriores = [], aleatorio = Math.random, tipos = TIPOS) {
  const historico = anteriores.length > 0 || !ultimoSorteado ? anteriores : [ultimoSorteado]
  const ultimos = historico.slice(-MAXIMO_SEGUIDAS)
  const cheio = ultimos.length === MAXIMO_SEGUIDAS && ultimos.every((t) => t === ultimos[0])
  const sem = cheio ? tipos.filter((t) => t !== ultimos[0]) : tipos
  const possiveis = sem.length > 0 ? sem : tipos
  ultimoSorteado = possiveis[Math.floor(aleatorio() * possiveis.length)]
  return ultimoSorteado
}
