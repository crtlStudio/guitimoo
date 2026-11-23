// ============================================================
// Sortear sem repetir o que saiu há pouco tempo.
// Usado pelas Horas (tartaruga) e pelo Detetive (coruja).
// ============================================================

/** Número inteiro ao calhas entre 0 e maximo - 1. */
const inteiro = (maximo, aleatorio) => Math.floor(aleatorio() * maximo)

/** Escolhe um elemento ao calhas, evitando os que estão em `recentes`. */
export function escolherSemRepetir(lista, chave, recentes, aleatorio = Math.random) {
  const novos = lista.filter((item) => !recentes.includes(chave(item)))
  const fonte = novos.length > 0 ? novos : lista // se já saíram todos, vale qualquer um
  return fonte[inteiro(fonte.length, aleatorio)]
}

/** Lista nova com `chave` à frente, sem repetidos, com no máximo `maximo`. */
export function lembrarRecente(recentes, chave, maximo = 5) {
  return [chave, ...recentes.filter((c) => c !== chave)].slice(0, maximo)
}
