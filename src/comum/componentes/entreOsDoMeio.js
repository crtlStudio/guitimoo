// ============================================================
// Para o dedo fantasma (ver DedoFantasma.jsx). Usado pela Matemática
// (sapo) e pela caixa das palavras do Português (panda).
// ============================================================

/**
 * Um ponto entre os dois elementos do meio de uma fila (ex.: os cubinhos ou
 * os cartões para escolher), para o dedo fantasma partir dali SEM apontar
 * para nenhum (seria uma dica). Ou a própria fila, se tiver menos de 2.
 */
export function entreOsDoMeio(seletor) {
  const fila = document.querySelector(seletor)
  const filhos = fila ? [...fila.children] : []
  if (filhos.length < 2) return fila
  const meio = Math.floor(filhos.length / 2)
  const a = filhos[meio - 1].getBoundingClientRect()
  const b = filhos[meio].getBoundingClientRect()
  const x = (a.right + b.left) / 2
  const y = (a.top + a.bottom) / 2
  return { getBoundingClientRect: () => ({ left: x, right: x, top: y, bottom: y, width: 0, height: 0 }) }
}
