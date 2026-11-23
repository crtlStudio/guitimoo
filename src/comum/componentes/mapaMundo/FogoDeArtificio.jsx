import { motion } from 'motion/react'
import { ESTOURO, FAISCAS, SUBIDA, explosoes } from './fogo'
import styles from './FogoDeArtificio.module.css'

/**
 * Fogo de artifício por cima do palco: em cada explosão, um foguete sobe do
 * fundo do palco e rebenta numa roda de faíscas coloridas que caem um
 * bocadinho e se apagam. Dura `duracao` segundos (o MapaMundo usa a duração
 * do som do fogo de artifício). É só decoração (não se pode tocar).
 */
function FogoDeArtificio({ duracao }) {
  return (
    <div className={styles.fogo} aria-hidden="true">
      {explosoes(duracao).map((explosao, e) => (
        <div key={e}>
          {/* O foguete: um risco de luz que sobe até ao ponto da explosão */}
          <motion.span
            className={styles.foguete}
            style={{ left: `${explosao.x}%`, '--cor': explosao.cores[0] }}
            initial={{ top: '105%', opacity: 0 }}
            animate={{ top: [`105%`, `${explosao.y}%`], opacity: [0, 1, 1, 0] }}
            transition={{ duration: SUBIDA, delay: explosao.atraso, ease: 'easeOut', times: [0, 0.1, 0.9, 1] }}
          />

          {/* O clarão no sítio da explosão */}
          <motion.span
            className={styles.clarao}
            style={{ left: `${explosao.x}%`, top: `${explosao.y}%`, '--cor': explosao.cores[0] }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.9, 0], scale: [0, 1.4, 1.8] }}
            transition={{ duration: 0.45, delay: explosao.atraso + SUBIDA }}
          />

          {/* As faíscas: saem do centro em roda, caem um pouco e apagam-se */}
          {Array.from({ length: FAISCAS }, (_, f) => {
            const angulo = (f / FAISCAS) * 2 * Math.PI + e // cada explosão um pouco rodada
            const raio = f % 2 === 0 ? 12 : 8 // duas rodas: uma maior e outra menor (em cqw)
            const dx = Math.cos(angulo) * raio
            const dy = Math.sin(angulo) * raio
            return (
              <motion.span
                key={f}
                className={styles.faisca}
                style={{
                  left: `${explosao.x}%`,
                  top: `${explosao.y}%`,
                  '--cor': explosao.cores[f % explosao.cores.length],
                }}
                initial={{ x: '0cqw', y: '0cqw', opacity: 0, scale: 0.4 }}
                animate={{
                  x: ['0cqw', `${dx}cqw`, `${dx * 1.1}cqw`],
                  y: ['0cqw', `${dy}cqw`, `${dy + 3}cqw`], // no fim cai um bocadinho
                  opacity: [0, 1, 0],
                  scale: [0.4, 1, 0.5],
                }}
                transition={{
                  duration: ESTOURO,
                  delay: explosao.atraso + SUBIDA,
                  ease: 'easeOut',
                  times: [0, 0.45, 1],
                }}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default FogoDeArtificio
