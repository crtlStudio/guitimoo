import { motion } from 'motion/react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { mudarProgresso } from '../../progresso/estado'
import { ESTRELAS_PARA_PASSAR, estrelasDosNiveis, nivelEstaAberto, somarEstrelasAoNivel } from '../../progresso/mundos'
import EcraEscolha from '../EcraEscolha'
import { useProgresso } from '../useProgresso'
import styles from './EmConstrucao.module.css'

/**
 * O ecrã de um nível do mundo que ainda não tem jogo: 🚧 "Em construção".
 * Rota: <mundo.rota>/nivel/<número> (ex.: /mundo/sapo/nivel/2).
 * Voltar leva ao mapa, com o sapo na pedra deste nível (?pedra=2).
 *
 * PROVISÓRIO: o botão "+100 ⭐" junta ao nível as estrelas que faltam para
 * passar, para se poder experimentar o desbloqueio no mapa. Sai quando os
 * mini-jogos estiverem feitos.
 */
function EmConstrucao({ mundo }) {
  const navegar = useNavigate()
  const progresso = useProgresso()
  const numero = Number(useParams().numero)
  const nivel = mundo.niveis.find((n) => n.numero === numero)
  const voltar = `${mundo.rota}?pedra=${numero}`

  // Nível que não existe ou ainda fechado (ex.: endereço escrito à mão): volta ao mapa
  if (!progresso) return null
  if (!nivel || !nivelEstaAberto(estrelasDosNiveis(progresso, mundo.id), numero)) {
    return <Navigate to={mundo.rota} replace />
  }

  function completar() {
    mudarProgresso((p) => somarEstrelasAoNivel(p, mundo.id, numero, ESTRELAS_PARA_PASSAR))
    navegar(voltar)
  }

  return (
    <EcraEscolha titulo={nivel.nome} voltar={voltar} imagem={mundo.fundo}>
      <div className={styles.veu} />
      <div className={styles.cartao} style={{ '--cor': nivel.cor }}>
        <motion.span
          className={styles.obras}
          aria-hidden="true"
          animate={{ rotate: [0, -8, 8, -4, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.2 }}
        >
          🚧
        </motion.span>
        <span className={styles.numero} aria-hidden="true">
          {numero}
        </span>
        <p className={styles.texto}>Em construção</p>

        {/* PROVISÓRIO: para experimentar o desbloqueio dos níveis */}
        <div className={styles.provisorio} role="group" aria-label="Experimentar: completar o nível">
          <motion.button
            type="button"
            className={styles.botao}
            onClick={completar}
            aria-label={`Completar com ${ESTRELAS_PARA_PASSAR} estrelas`}
            whileTap={{ scale: 0.92 }}
          >
            +{ESTRELAS_PARA_PASSAR} ⭐
          </motion.button>
        </div>
      </div>
    </EcraEscolha>
  )
}

export default EmConstrucao
