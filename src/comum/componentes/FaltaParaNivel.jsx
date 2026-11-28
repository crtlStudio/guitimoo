import { motion } from 'motion/react'
import { ESTRELAS_PARA_PASSAR, estrelasDosNiveis } from '../progresso/mundos'
import trofeu from '../imagens/icones_gerais/trofeu.png'
import { useProgresso } from './useProgresso'
import styles from './FaltaParaNivel.module.css'

/** A janela do mapa (largura ÷ altura) que aparece no cartão. */
const ASPETO = 3.4
/** A imagem do mapa é 16:9. */
const IMAGEM = 16 / 9
/** Quanto o sapo sobe no salto, em % da altura do mapa. */
const SALTO = 6
/** Quanto dura uma volta do "filme" (espera, salto, fica na pedra), em segundos. */
const DURACAO = 3.2

/** Onde fica a bolinha com o número de um nível: no `marcador` do mapa.js (o centro). */
function sitioDaBolinha(nivel) {
  const { x, y } = nivel.marcador ?? { x: nivel.x, y: nivel.y }
  return { left: `${x}%`, top: `${y}%` }
}

/**
 * A janela do mapa (em % da imagem) que mostra as duas pedras e o sapo
 * inteiro nas duas, com o aspeto ASPETO e sem sair da imagem.
 */
function janela(mapa, de, para) {
  const alto = (p) => p.y - mapa.alturaDaMascote * p.fator
  const cima = Math.min(alto(de), alto(para)) - SALTO - 2
  const baixo = Math.max(de.y, para.y) + 5
  // As pedras e as bolinhas dos números (com folga para a bolinha caber inteira)
  const xs = [de, para].flatMap((p) => [p.x, p.marcador?.x ?? p.x])
  const esq = Math.min(...xs) - 6
  const dir = Math.max(...xs) + 6
  // A largura que chega para tudo, já com o aspeto certo
  const largura = Math.min(100, Math.max(dir - esq, ((baixo - cima) * ASPETO) / IMAGEM))
  const altura = Math.min(100, (largura * IMAGEM) / ASPETO)
  const entre = (v, min, max) => Math.min(Math.max(v, min), max)
  const x = entre((esq + dir) / 2 - largura / 2, 0, 100 - largura)
  const y = entre((cima + baixo) / 2 - altura / 2, 0, 100 - altura)
  return { x, y, largura, altura }
}

/**
 * No ecrã de fim de jogo de um mundo (ex.: a Ilha do Sapo): quantas estrelas
 * faltam para o nível seguinte, e um pequeno "filme" em repetição com o mapa
 * do mundo: a mascote salta da pedra do nível que está a jogar (onde está no
 * mapa) para a pedra do nível seguinte. Assim a criança percebe o que vai
 * acontecer.
 *
 * Props: mapa (ex.: MAPA_SAPO); numero (o nível que se está a jogar, 1 a 5).
 * Lê as estrelas do nível do progresso, ao vivo (os +15 do fim chegam depois
 * de o ecrã aparecer). Se o nível já estava completo (as estrelas continuam
 * a vir para ele enquanto o seguinte não tem jogos): "O nível N já está
 * aberto!", com o mesmo salto. No último nível não há pedra seguinte: mostra
 * o TROFÉU que se ganha no fim (cinzento enquanto faltam estrelas).
 */
function FaltaParaNivel({ mapa, numero }) {
  const progresso = useProgresso()
  if (!progresso) return null

  const estrelas = estrelasDosNiveis(progresso, mapa.id)[numero - 1] ?? 0
  const faltam = ESTRELAS_PARA_PASSAR - estrelas
  // O nível já estava completo (ex.: o seguinte ainda não tem jogos e as
  // estrelas continuam a vir para este): mostra que o seguinte já está aberto
  const completo = faltam <= 0
  const pedra = (n) => mapa.niveis.find((nivel) => nivel.numero === n)
  // A jogar o nível N, o sapo está na pedra N (como no mapa) e salta para a
  // pedra do nível seguinte: é para lá que vai quando passar este nível
  const de = pedra(numero)
  const para = pedra(numero + 1)
  if (!de) return null
  // O último nível: não há pedra seguinte, há o troféu
  if (!para) {
    return (
      <motion.div
        className={`${styles.caixa} ${styles.caixaDoTrofeu}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6 }}
        role="status"
      >
        <motion.img
          className={`${styles.trofeu} ${completo ? '' : styles.trofeuPorGanhar}`}
          src={trofeu}
          alt=""
          draggable="false"
          animate={{ y: [0, -5, 0], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.6 }}
        />
        <p className={styles.texto}>
          {completo ? (
            <>
              🏆 Já ganhaste o <strong>troféu</strong> da {mapa.titulo}!
            </>
          ) : (
            <>
              {faltam === 1 ? 'Falta' : 'Faltam'} <strong>{faltam} ⭐</strong> para ganhares o troféu!
            </>
          )}
        </p>
      </motion.div>
    )
  }

  // O mapa inteiro, maior que a caixa, puxado para mostrar só a janela
  const j = janela(mapa, de, para)
  const mapaInteiro = {
    width: `${(100 * 100) / j.largura}%`,
    height: `${(100 * 100) / j.altura}%`,
    left: `${(-j.x * 100) / j.largura}%`,
    top: `${(-j.y * 100) / j.altura}%`,
  }

  // O "filme": aparece na pedra, espera, salta, fica na pedra nova e desaparece
  const meio = { x: (de.x + para.x) / 2, y: (de.y + para.y) / 2 }
  const filme = {
    left: [de.x, de.x, de.x, meio.x, para.x, para.x, para.x].map((v) => `${v}%`),
    top: [de.y, de.y, de.y, meio.y - SALTO, para.y, para.y, para.y].map((v) => `${v}%`),
    height: [de, de, de, meio, para, para, para].map(
      (p) => `${mapa.alturaDaMascote * (p.fator ?? (de.fator + para.fator) / 2)}%`,
    ),
    opacity: [0, 1, 1, 1, 1, 1, 0],
  }
  const tempo = { duration: DURACAO, times: [0, 0.08, 0.35, 0.47, 0.6, 0.9, 1], repeat: Infinity, delay: 2 }

  return (
    <motion.div
      className={styles.caixa}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      // Depois dos +15 do fim (que podem completar o nível: aí fica o "Passaste de nível!")
      transition={{ delay: 1.6 }}
      role="status"
    >
      <p className={styles.texto}>
        {completo ? (
          <>
            🔓 O <strong>nível {numero + 1}</strong> já está aberto!
          </>
        ) : (
          <>
            {faltam === 1 ? 'Falta' : 'Faltam'} <strong>{faltam} ⭐</strong> para o nível {numero + 1}!
          </>
        )}
      </p>

      <div className={styles.janela} style={{ aspectRatio: ASPETO }} aria-hidden="true">
        <div className={styles.mapa} style={mapaInteiro}>
          <img className={styles.fundo} src={mapa.fundo} alt="" draggable="false" />

          {/* As bolinhas dos dois níveis, encostadas às pedras como no mapa do
              mundo (o `marcador` do mapa.js); a pedra do início não tem */}
          {de.numero && (
            <span className={styles.bolinha} style={sitioDaBolinha(de)}>
              {de.numero}
            </span>
          )}
          <motion.span
            className={`${styles.bolinha} ${styles.seguinte}`}
            style={sitioDaBolinha(para)}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.4 }}
          >
            {para.numero}
          </motion.span>

          {/* O sapo a saltar de uma pedra para a outra */}
          <motion.img
            className={styles.mascote}
            src={mapa.mascote}
            alt=""
            draggable="false"
            initial={{ opacity: 0 }}
            animate={filme}
            transition={tempo}
          />
        </div>
      </div>
    </motion.div>
  )
}

export default FaltaParaNivel
