// ============================================================
// Sortear sem repetir a vez anterior: cada jogo lembra-se da "chave" da
// última pergunta (ex.: a sequência 1–10, o padrão 'aab' com frutas) e
// volta a sortear enquanto sair igual. Serve para todos os jogos.
// ============================================================

/**
 * Uma memória da última chave de um jogo (vive enquanto a app está aberta:
 * também entre rondas e no "Jogar outra vez").
 *   const memoria = criarMemoria()
 *   const pergunta = memoria.sortear(() => criarAlgo(), (p) => p.chave)
 */
export function criarMemoria(tentativas = 20) {
  let ultima = null
  return {
    /**
     * Chama `criar()` até a chave (`chaveDe(resultado)`) ser diferente da da
     * vez anterior (no máximo `tentativas` vezes: se só houver uma hipótese,
     * fica essa). Lembra-se da chave nova e devolve o resultado.
     */
    sortear(criar, chaveDe) {
      let resultado = criar()
      for (let i = 1; i < tentativas && chaveDe(resultado) === ultima; i++) resultado = criar()
      ultima = chaveDe(resultado)
      return resultado
    },
  }
}
