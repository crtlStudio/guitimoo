import { motion } from 'motion/react'
import CabecaMascote from '../../../../comum/componentes/CabecaMascote'
import styles from './DeDoisEmDois.module.css'

/** Os números da reta do "filme" (de 1 a 8). */
const RETA = [1, 2, 3, 4, 5, 6, 7, 8]
/** Quanto dura cada salto e a pausa antes de repetir (segundos). */
const SALTO = 0.7
const PAUSA = 1.2

/**
 * A ajuda do Ordenar quando os números vão de 2 em 2: uma etiqueta
 * ("Números pares" / "Números ímpares", "de 2 em 2") e um pequeno "filme"
 * em repetição: numa reta de 1 a 8, a mascote salta de 2 em 2 (2 → 4 → 6 → 8,
 * ou 1 → 3 → 5 → 7), com um "+2" em cada salto; os números onde aterra
 * estão marcados, os outros ficam clarinhos (são os que se saltam).
 *
 * Props: tipo: 'pares' ou 'impares'.
 */
function DeDoisEmDois({ tipo }) {
  const pares = tipo === 'pares'
  const paragens = RETA.filter((n) => (n % 2 === 0) === pares) // onde a mascote aterra
  const sitio = (n) => ((n - 1) / (RETA.length - 1)) * 100 // % da reta

  // Os saltos: aterra em cada paragem, subindo a meio de cada salto
  const left = []
  const y = []
  paragens.forEach((n, i) => {
    if (i > 0) {
      left.push(`${(sitio(paragens[i - 1]) + sitio(n)) / 2}%`)
      y.push('-70%')
    }
    left.push(`${sitio(n)}%`)
    y.push('0%')
  })
  const duracao = SALTO * (paragens.length - 1)

  return (
    <motion.div
      className={styles.caixa}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4 }}
      role="note"
      aria-label={pares ? 'Números pares, de 2 em 2' : 'Números ímpares, de 2 em 2'}
    >
      <span className={styles.etiqueta}>{pares ? 'Números pares' : 'Números ímpares'}</span>
      <span className={styles.subtitulo}>de 2 em 2</span>

      <div className={styles.reta} aria-hidden="true">
        {/* Os "+2" por cima de cada salto */}
        {paragens.slice(1).map((n, i) => (
          <span key={n} className={styles.mais} style={{ left: `${(sitio(paragens[i]) + sitio(n)) / 2}%` }}>
            +2
          </span>
        ))}

        {/* A mascote aos saltos */}
        <motion.span
          className={styles.mascote}
          animate={{ left, y }}
          transition={{ duration: duracao, ease: 'easeInOut', repeat: Infinity, repeatDelay: PAUSA }}
        >
          <CabecaMascote />
        </motion.span>

        {/* Os números da reta: os das paragens marcados */}
        <span className={styles.linha} />
        {RETA.map((n) => (
          <span
            key={n}
            className={`${styles.numero} ${paragens.includes(n) ? styles.paragem : ''}`}
            style={{ left: `${sitio(n)}%` }}
          >
            {n}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

export default DeDoisEmDois
