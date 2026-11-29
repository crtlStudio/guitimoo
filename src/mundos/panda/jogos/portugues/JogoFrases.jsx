import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import styles from './JogoFrases.module.css'

/** Tempo a ler a frase completa antes da ronda seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2800

/** As cores das palavras para escolher, pela ordem. */
const CORES = ['#e5483f', '#2f80d8', '#c98500', '#8e5bd0', '#1f9488']

/** Se o ponto (onde o dedo largou) está em cima do elemento. */
function estaNo(elemento, { x, y }) {
  const c = elemento.getBoundingClientRect()
  const [px, py] = [x - window.scrollX, y - window.scrollY]
  return px >= c.left && px <= c.right && py >= c.top && py <= c.bottom
}

/**
 * "Completa a frase": em cima, a frase com palavras em falta; em baixo, as
 * palavras. Toca-se numa (vai para o 1.º espaço vazio) ou arrasta-se para o
 * espaço; tocar numa já posta tira-a. Com os espaços todos cheios, verifica: as
 * certas ficam e as erradas voltam para baixo.
 * Uma ronda só: no fim chama aoProxima().
 *
 * Com `madeira` é o "Ordena a frase": faltam as palavras todas, que são placas
 * de madeira, e os espaços estão numa caixa de madeira.
 *
 * Props: escalao, sortear(escalao) (a ronda: ver regras/frases.js), aoAcertar(), aoErrar(), aoProxima()
 */
function JogoFrases({ escalao, sortear, madeira = false, aoAcertar, aoErrar, aoProxima }) {
  const [ronda, setRonda] = useState(null) // ver regras/frases.js (null enquanto carrega)
  const [postas, setPostas] = useState([]) // a palavra em cada espaço (undefined = vazio)
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const espacos = useRef([])
  const arrastou = useRef(false) // a arrastar, o clique do fim não conta
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // (o jaComecou evita gastar duas frases em desenvolvimento)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    sortear(escalao).then(setRonda)
  }, [escalao, sortear])

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null
  const { textos, faltam, opcoes } = ronda
  const ganhou = faltam.every((p, i) => postas[i] === p)

  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  function por(palavra, espaco) {
    if (ganhou || espaco === -1) return
    const novas = faltam.map((_, i) => (i === espaco ? palavra : postas[i]))
    setMensagem(null)
    if (novas.includes(undefined)) {
      setPostas(novas)
      tocarEfeito('cubinho')
      return
    }
    // Todos os espaços cheios: as erradas voltam para baixo
    setPostas(novas.map((p, i) => (p === faltam[i] ? p : undefined)))
    if (novas.some((p, i) => p !== faltam[i])) {
      aoErrar?.()
      falar('erro')
      return
    }
    falar('fim')
    const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
    if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
  }

  const primeiroVazio = () => faltam.findIndex((_, i) => postas[i] === undefined)

  return (
    <>
      <motion.div className={`${styles.cartao} ${madeira ? styles.caixa : ''}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>
        {textos.map((texto, i) => (
          <span key={i}>
            {texto}
            {i < faltam.length && (
              <button
                type="button"
                ref={(el) => {
                  espacos.current[i] = el
                }}
                className={`${styles.espaco} ${postas[i] ? styles.cheio : ''} ${ganhou ? styles.certo : ''}`}
                disabled={ganhou || !postas[i]}
                onClick={() => setPostas(postas.map((p, k) => (k === i ? undefined : p)))}
                aria-label={postas[i] ? `${postas[i]} (tirar)` : 'Palavra em falta'}
              >
                {postas[i] ?? ''}
              </button>
            )}
          </span>
        ))}
      </motion.div>

      <BalaoMascote mensagem={mensagem} className={styles.mensagem} />
      {ganhou && <Festa semente={ronda.frase} origem={{ x: 50, y: 40 }} />}

      {/* As palavras para escolher */}
      <div className={`${styles.palavras} ${madeira ? styles.placas : ''}`} role="group" aria-label="Palavras">
        {opcoes.map((palavra, n) => (
          <motion.button
            key={palavra}
            type="button"
            className={styles.palavra}
            style={{ '--cor': CORES[n], visibility: postas.includes(palavra) ? 'hidden' : 'visible' }}
            disabled={ganhou}
            drag={!ganhou}
            dragSnapToOrigin
            dragElastic={1}
            dragMomentum={false}
            whileDrag={{ scale: 1.1, zIndex: 5 }}
            onPointerDown={() => {
              arrastou.current = false
            }}
            onDragStart={() => {
              arrastou.current = true
            }}
            onDragEnd={(evento, info) => por(palavra, faltam.findIndex((_, i) => estaNo(espacos.current[i], info.point)))}
            onClick={() => !arrastou.current && por(palavra, primeiroVazio())}
          >
            {palavra}
          </motion.button>
        ))}
      </div>
    </>
  )
}

export default JogoFrases
