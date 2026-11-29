import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'
import { ABECEDARIO, casaDoDesenho, casasDe, chave, grelhaDe, sortearCruzadas } from './regras/cruzadas'
import styles from './JogoCruzadas.module.css'

/** Tempo a festejar antes da ronda seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/** A casa (a chave) mais perto do sítio onde se largou a letra, ou undefined se foi longe de todas. */
function casaPerto(casas, { x, y }) {
  const [px, py] = [x - window.scrollX, y - window.scrollY]
  const perto = Object.entries(casas)
    .filter(([, el]) => el)
    .map(([k, el]) => {
      const c = el.getBoundingClientRect()
      return { k, longe: Math.hypot(px - c.left - c.width / 2, py - c.top - c.height / 2) / c.width }
    })
    .sort((a, b) => a.longe - b.longe)[0]
  return perto?.longe < 0.8 ? perto.k : undefined
}

/**
 * Palavras cruzadas: em cima está o abecedário todo; antes da 1.ª letra de cada
 * palavra está o seu desenho. Arrasta-se cada letra para o seu quadrado: na casa
 * certa fica lá, noutra volta (erro) e fora da grelha volta sem erro. As letras do
 * abecedário nunca se gastam. A ronda são as palavras todas.
 *
 * Props: escalao ('5-6' ou '7-8'), aoAcertar(), aoErrar(), aoProxima()
 */
function JogoCruzadas({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const [ronda, setRonda] = useState(null) // ver cruzar (null até ser sorteada)
  const [postas, setPostas] = useState([]) // as casas já certas ('l,c')
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const casas = useRef({}) // os quadrados, por casa
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // (o jaComecou evita gastar palavras a dobrar em desenvolvimento)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    setRonda(sortearCruzadas(escalao))
  }, [escalao])

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null
  const { palavras, linhas, colunas } = ronda
  const grelha = grelhaDe(palavras)
  const ganhou = postas.length === grelha.size

  function acertar(casa) {
    const novas = [...postas, casa]
    setPostas(novas)
    if (novas.length < grelha.size) {
      tocarEfeito('cubinho')
      setMensagem(null)
    } else {
      setMensagem((m) => ({ tipo: 'fim', vez: (m?.vez ?? 0) + 1 }))
      const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
      if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
    }
  }

  function largar(letra, ponto) {
    const casa = casaPerto(casas.current, ponto)
    if (!casa || postas.includes(casa)) return
    if (grelha.get(casa) === letra) {
      acertar(casa)
    } else {
      aoErrar?.()
      setMensagem((m) => ({ tipo: 'erro', vez: (m?.vez ?? 0) + 1 }))
    }
  }

  /** Com o teclado (Enter), a letra vai para a 1.ª casa vazia que for dela. */
  function escrever(letra) {
    const casa = [...grelha.keys()].find((k) => grelha.get(k) === letra && !postas.includes(k))
    if (casa) acertar(casa)
  }

  return (
    <>
      <div className={styles.abecedario} role="group" aria-label="Letras">
        {ABECEDARIO.map((letra) => (
          <motion.button
            key={letra}
            type="button"
            className={styles.letra}
            drag
            dragSnapToOrigin
            dragElastic={1}
            dragMomentum={false}
            whileDrag={{ scale: 1.15, zIndex: 1 }}
            onDragEnd={(evento, info) => largar(letra, info.point)}
            onKeyDown={(e) => e.key === 'Enter' && escrever(letra)}
          >
            {letra}
          </motion.button>
        ))}
      </div>

      <div className={styles.espaco}>
        <div
          className={styles.grelha}
          style={{ '--casa': `${Math.min(4.8, 35 / linhas)}cqw`, '--linhas': linhas, '--colunas': colunas }}
        >
          {[...grelha].map(([k, letra]) => {
            const [l, c] = k.split(',').map(Number)
            const numero = palavras.findIndex((p) => p.l === l && p.c === c) + 1
            const posta = postas.includes(k)
            return (
              <div
                key={k}
                ref={(el) => {
                  casas.current[k] = el
                }}
                className={`${styles.casa} ${posta ? styles.certa : ''}`}
                style={{ gridRow: l + 1, gridColumn: c + 1 }}
              >
                {numero > 0 && <span className={styles.numero}>{numero}</span>}
                {posta && letra}
              </div>
            )
          })}
          {/* O desenho de cada palavra, junto da sua linha */}
          {palavras.map((p) => {
            const [l, c] = casaDoDesenho(p)
            const feita = casasDe(p).every((casa) => postas.includes(chave(...casa)))
            return (
              <span key={p.palavra} className={`${styles.imagem} ${feita ? styles.feita : ''}`} style={{ gridRow: l + 1, gridColumn: c + 1 }}>
                <ImagemPalavra palavra={p.palavra} />
              </span>
            )
          })}
        </div>
      </div>

      <BalaoMascote mensagem={mensagem} className={styles.mensagem} />
      {ganhou && <Festa semente={palavras[0].palavra} origem={{ x: 50, y: 60 }} />}
    </>
  )
}

export default JogoCruzadas
