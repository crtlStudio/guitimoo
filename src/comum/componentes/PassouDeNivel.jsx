import { motion } from 'motion/react'
import { useEffect } from 'react'
import { pararEfeito, tocarEfeito } from '../audio/efeitos'
import trofeu from '../imagens/icones_gerais/trofeu.png'
import styles from './PassouDeNivel.module.css'

/** Quanto dura a festa de passar de nível (o fogo de artifício e o seu som), em segundos. */
export const DURACAO_DA_FESTA_DE_NIVEL = 4

/** O som do fogo vai baixando nestes últimos segundos (o som tem 5,7 s: é cortado). */
const FADE = 0.6

/**
 * No ecrã de fim de jogo, quando as estrelas deste jogo completaram um nível
 * do mundo (ex.: as 100 do nível 1 da Ilha do Sapo): "Passaste de nível!",
 * com a bolinha do nível novo, e o som do fogo de artifício (o fogo em si
 * desenha-o o FimDeJogo, por cima de tudo).
 *
 * Props: seguinte (o número do nível que abriu); ultimo: se era o último nível
 * (aí não há nível novo: ganha o TROFÉU, grande, a saltar e a brilhar).
 */
function PassouDeNivel({ seguinte, ultimo = false }) {
  // O som do fogo de artifício: começa já e vai baixando no fim
  useEffect(() => {
    tocarEfeito('fogo')
    const baixar = setTimeout(() => pararEfeito('fogo', FADE * 1000), (DURACAO_DA_FESTA_DE_NIVEL - FADE) * 1000)
    return () => {
      clearTimeout(baixar)
      pararEfeito('fogo')
    }
  }, [])

  return (
    <motion.div
      className={styles.nivel}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: [0.4, 1.15, 1] }}
      transition={{ duration: 0.6, delay: 0.2 }}
      role="status"
    >
      {ultimo ? (
        <>
          {/* O último nível: o troféu! */}
          <span className={styles.brilho} aria-hidden="true">
            <motion.img
              className={styles.trofeu}
              src={trofeu}
              alt=""
              draggable="false"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: [0, 1.3, 1], rotate: [-20, 10, 0] }}
              transition={{ duration: 0.9, delay: 0.5 }}
            />
          </span>
          <span className={styles.titulo}>Ganhaste o troféu!</span>
          <motion.span
            className={styles.trofeuPequeno}
            aria-hidden="true"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.4 }}
          >
            🏆
          </motion.span>
        </>
      ) : (
        <span className={styles.titulo}>Passaste de nível!</span>
      )}
      {!ultimo && (
        <span className={styles.novo}>
          <motion.span
            className={styles.bolinha}
            aria-label={`Nível ${seguinte}`}
            animate={{ scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}
          >
            {seguinte}
          </motion.span>
          <span className={styles.cadeado} aria-hidden="true">
            🔓
          </span>
        </span>
      )}
    </motion.div>
  )
}

export default PassouDeNivel
