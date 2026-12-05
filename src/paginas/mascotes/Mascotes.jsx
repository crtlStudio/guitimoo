import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { iniciarMusicaFundo } from '../../comum/audio/musica'
import EcraEscolha from '../../comum/componentes/EcraEscolha'
import { usePerfil } from '../../comum/componentes/useProgresso'
import { MASCOTES } from '../../comum/progresso/config'
import { mudarProgresso } from '../../comum/progresso/estado'
import { escolherMascote } from '../../comum/progresso/progresso'
import imagemMascotes from '../../comum/imagens/fundo_mascotes.webp'
import styles from './Mascotes.module.css'

// Onde fica cada mascote na imagem (da esquerda para a direita)
const POSICAO = {
  sapo: styles.sapo,
  panda: styles.panda,
  coruja: styles.coruja,
  tartaruga: styles.tartaruga,
}

/**
 * Escolher a mascote: a criança escolhe quem vai ajudar a acabar o projeto.
 * Toca-se na temática (por cima), na mascote ou no nome (por baixo).
 * A mascote que já estava escolhida tem uma estrela. Pode-se trocar sempre:
 * o progresso de cada mascote fica guardado. É a 1.ª escolha: a seguir,
 * o mapa do mundo da mascote (se já tiver) ou o nível (com a mascote ao lado).
 */
function Mascotes() {
  const navegar = useNavigate()
  const ativa = usePerfil()?.mascoteAtiva

  // Aqui toca sempre a música inicial (também ao voltar de um jogo ou de um mundo)
  useEffect(() => iniciarMusicaFundo(), [])

  function escolher(id) {
    mudarProgresso((progresso) => escolherMascote(progresso, id))
    // Mascote com mundo (ex.: o Sapo) → o mapa do mundo; as outras → o nível
    navegar(MASCOTES.find((m) => m.id === id)?.mundo ?? '/nivel')
  }

  return (
    <EcraEscolha titulo="Quem vais ajudar?" voltar="/" imagem={imagemMascotes}>
      <nav aria-label="Mascotes">
        {MASCOTES.map(({ id, nome, tema }) => {
          // 'Sapo construtor' → 2 linhas: 'Sapo' e 'construtor'
          const [primeira, ...resto] = nome.split(' ')
          return (
            <button
              key={id}
              type="button"
              className={`${styles.botao} ${POSICAO[id]} ${id === ativa ? styles.ativa : ''}`}
              onClick={() => escolher(id)}
              aria-pressed={id === ativa}
            >
              <span className={styles.tema}>{tema}</span>
              <span className={styles.nome}>
                {id === ativa && (
                  <span className={styles.estrela} aria-hidden="true">
                    ⭐
                  </span>
                )}
                <span className={styles.linha}>{primeira}</span>
                <span className={styles.linha}>{resto.join(' ')}</span>
              </span>
            </button>
          )
        })}
      </nav>
    </EcraEscolha>
  )
}

export default Mascotes
