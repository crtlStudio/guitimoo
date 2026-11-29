// ============================================================
// Sortear sem repetir a vez anterior: cada jogo lembra-se da "chave" da
// última pergunta (ex.: a sequência 1–10, o padrão 'aab' com frutas) e
// volta a sortear enquanto sair igual. Serve para todos os jogos.
// ============================================================

/**
 * Uma memória das últimas chaves de um jogo (vive enquanto a app está
 * aberta: também entre rondas e no "Jogar outra vez"). Lembra-se das DUAS
 * últimas: em desenvolvimento (npm run dev), o React cria cada jogo duas
 * vezes e só uma aparece; assim, a que apareceu nunca volta logo a seguir.
 *   const memoria = criarMemoria()
 *   const pergunta = memoria.sortear(() => criarAlgo(), (p) => p.chave)
 */
export function criarMemoria(tentativas = 40, lembrar = 2) {
  let ultimas = []
  return {
    /**
     * Chama `criar()` até a chave (`chaveDe(resultado)`) ser diferente das
     * últimas (no máximo `tentativas` vezes: se houver poucas hipóteses, fica
     * pelo menos diferente da última). Lembra-se da chave nova e devolve o resultado.
     */
    sortear(criar, chaveDe) {
      let resultado = criar()
      for (let i = 1; i < tentativas && ultimas.includes(chaveDe(resultado)); i++) resultado = criar()
      for (let i = 1; i < tentativas && chaveDe(resultado) === ultimas.at(-1); i++) resultado = criar()
      ultimas = [...ultimas, chaveDe(resultado)].slice(-lembrar)
      return resultado
    },
  }
}
