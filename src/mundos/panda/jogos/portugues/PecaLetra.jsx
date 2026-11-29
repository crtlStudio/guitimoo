/** O contorno: um quadrado 100×100 com orelha à direita e buraco à esquerda (encaixam em fila). */
const CONTORNO =
  'M0 0H100V34C100 40 104 40 108 36C116 28 126 36 126 50C126 64 116 72 108 64C104 60 100 60 100 66V100' +
  'H0V66C0 60 4 60 8 64C16 72 26 64 26 50C26 36 16 28 8 36C4 40 0 40 0 34Z'

/**
 * Uma peça de puzzle com uma letra (sem letra: só o contorno). Ocupa a largura
 * de quem a usa; as cores vêm de --fundo, --borda, --base e --tinta.
 * O toque conta só dentro do contorno, com `pointer-events` na própria peça.
 */
function PecaLetra({ letra = '', tracejada = false }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" style={{ display: 'block', overflow: 'visible' }} aria-hidden="true">
      {!tracejada && <path d={CONTORNO} transform="translate(0 6)" fill="var(--base, #a8692a)" />}
      <path
        d={CONTORNO}
        fill="var(--fundo, #fffdf6)"
        stroke="var(--borda, #c98f4a)"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeDasharray={tracejada ? '9 7' : undefined}
      />
      <text x="62" y="52" textAnchor="middle" dominantBaseline="central" fontSize="60" fill="var(--tinta, #5a3912)">
        {letra}
      </text>
    </svg>
  )
}

export default PecaLetra
