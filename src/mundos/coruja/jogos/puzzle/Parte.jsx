import styles from './JogoPuzzle.module.css'

// O desenho de uma parte com forma de peça de puzzle (ver regras/forma.js).
// As medidas do tabuleiro são em cqw: { largura, altura }.

/** O sítio da caixa de uma parte (o retângulo com margem para as bolas), dentro do tabuleiro. */
export const caixaNoTabuleiro = ({ forma }, tabuleiro) => ({
  left: `${forma.caixa.x * tabuleiro.largura}cqw`,
  top: `${forma.caixa.y * tabuleiro.altura}cqw`,
  ...tamanhoDaCaixa({ forma }, tabuleiro),
})

/** Só o tamanho da caixa de uma parte (para as partes soltas). */
export const tamanhoDaCaixa = ({ forma }, tabuleiro) => ({
  width: `${forma.caixa.l * tabuleiro.largura}cqw`,
  height: `${forma.caixa.a * tabuleiro.altura}cqw`,
})

/** O retângulo da parte (sem as bolas) dentro da sua caixa, em % (para saber onde se largou). */
export const retanguloNaCaixa = ({ x, y, l, a, forma }) => ({
  left: `${((x - forma.caixa.x) / forma.caixa.l) * 100}%`,
  top: `${((y - forma.caixa.y) / forma.caixa.a) * 100}%`,
  width: `${(l / forma.caixa.l) * 100}%`,
  height: `${(a / forma.caixa.a) * 100}%`,
})

/** O recorte (clipPath) de uma parte, com o `id` dado. Vai dentro de quem o usa. */
export function Recorte({ id, parte }) {
  return (
    <svg className={styles.semTamanho} aria-hidden="true">
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <path d={parte.forma.caminho} />
      </clipPath>
    </svg>
  )
}

/** O contorno de uma parte (tracejado no lugar vazio; cheio na parte). */
export function Contorno({ parte, className }) {
  return (
    <svg className={`${styles.contorno} ${className}`} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path d={parte.forma.caminho} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/**
 * Uma parte desenhada: o seu pedaço da figura, recortado com a forma de peça,
 * e o contorno. Ocupa a caixa toda de quem a contém. `id` tem de ser único na página.
 */
export function DesenhoDaParte({ id, url, parte, tabuleiro }) {
  return (
    <>
      <Recorte id={id} parte={parte} />
      <span className={styles.recortada} style={{ clipPath: `url(#${id})`, WebkitClipPath: `url(#${id})` }}>
        <img
          className={styles.figuraDaParte}
          src={url}
          alt=""
          draggable="false"
          style={{
            width: `${tabuleiro.largura}cqw`,
            height: `${tabuleiro.altura}cqw`,
            left: `${-parte.forma.caixa.x * tabuleiro.largura}cqw`,
            top: `${-parte.forma.caixa.y * tabuleiro.altura}cqw`,
          }}
        />
      </span>
      <Contorno parte={parte} className={styles.contornoCheio} />
    </>
  )
}
