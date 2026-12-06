import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import { Contorno, DesenhoDaParte, Recorte, caixaNoTabuleiro, retanguloNaCaixa, tamanhoDaCaixa } from './Parte'
import { criarRonda } from './regras/puzzle'
import styles from './JogoPuzzle.module.css'

const ESPERA_ENTRE_RONDAS = 1800 // milissegundos até ao puzzle seguinte
const SOLTA = 0.8 // as partes soltas ficam um pouco mais pequenas (para caberem); ao agarrar, crescem

/** O tabuleiro no jogo, em cqw (as partes têm o tamanho dos seus lugares). */
export const TABULEIRO = { largura: 30, altura: 39 }

// As imagens do puzzle (800 × 1040, a proporção do tabuleiro), pelo id da figura
const IMAGENS = Object.fromEntries(
  Object.entries(import.meta.glob('../../imagens/puzzle/*.webp', { eager: true, import: 'default' })).map(
    ([caminho, url]) => [caminho.split('/').at(-1).replace('.webp', ''), url],
  ),
)

/** O endereço da imagem de uma figura ({ id, tipo }). */
export const imagemDaFigura = (figura) => IMAGENS[figura.id]

// As figuras que já saíram (ficam entre jogos: a regra de ouro, não repetir)
let recentes = []

/** Diz se o ponto (onde o dedo largou) está por cima da caixa do elemento. */
function estaPorCima(ponto, elemento) {
  const caixa = elemento?.getBoundingClientRect()
  if (!caixa) return false
  const x = ponto.x - window.scrollX
  const y = ponto.y - window.scrollY
  return x >= caixa.left && x <= caixa.right && y >= caixa.top && y <= caixa.bottom
}

/**
 * O Puzzle: em cima, a figura inteira (o modelo) e o tabuleiro com os
 * lugares vazios; à volta, as partes espalhadas. A criança arrasta cada
 * parte para o seu lugar (ou toca na parte e depois no lugar).
 * O puzzle inteiro conta como uma pergunta: as 5 estrelas só vêm se não
 * errar nenhum lugar. Com todas as partes no sítio, vem o puzzle seguinte.
 * Props: escalao, aoAcertar() e aoErrar() (avisam a página: sons e estrelas).
 */
function JogoPuzzle({ escalao, aoAcertar, aoErrar }) {
  const [ronda, setRonda] = useState(null) // { figura, partes }
  const [numero, setNumero] = useState(0) // conta os puzzles
  const [colocadas, setColocadas] = useState([]) // ids das partes já no lugar
  const [selecionada, setSelecionada] = useState(null) // id da parte tocada
  const [erro, setErro] = useState(null) // { id, vez }: o lugar que abana
  const [mensagem, setMensagem] = useState(null)
  const lugares = useRef({}) // os elementos dos lugares, para saber onde se largou
  const temporizador = useRef(null)

  function novaRonda() {
    const nova = criarRonda(escalao, recentes)
    recentes = nova.recentes
    setRonda(nova)
    setColocadas([])
    setSelecionada(null)
    setErro(null)
    setMensagem(null)
    setNumero((n) => n + 1)
  }

  // O primeiro puzzle, ao abrir (só uma vez, mesmo que o efeito corra duas)
  const jaComecou = useRef(false)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    novaRonda()
  }, [])

  // Ao sair do jogo, cancela a passagem automática para o puzzle seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  /** A criança pôs a parte num lugar (a arrastar ou a tocar). */
  function tentar(parte, lugarId) {
    if (colocadas.includes(parte.id)) return
    if (parte.id !== lugarId) {
      aoErrar?.()
      setErro((anterior) => ({ id: lugarId, vez: (anterior?.vez ?? 0) + 1 }))
      setMensagem((anterior) => ({ tipo: 'erro', vez: (anterior?.vez ?? 0) + 1 }))
      setSelecionada(null)
      return
    }
    const novas = [...colocadas, parte.id]
    const feito = novas.length === ronda.partes.length
    // Só o puzzle completo conta para o jogo (true = era o último: vem aí o
    // ecrã de fim); uma parte certa antes disso só toca o som
    let acabou = false
    if (feito) acabou = aoAcertar?.()
    else tocarEfeito('certo')
    setColocadas(novas)
    setSelecionada(null)
    setErro(null)
    setMensagem((anterior) => ({ tipo: feito ? 'fim' : 'boa', vez: (anterior?.vez ?? 0) + 1 }))
    if (feito && !acabou) temporizador.current = setTimeout(novaRonda, ESPERA_ENTRE_RONDAS)
  }

  /** Largou a parte: em cima de que lugar? (Longe de todos: só volta para trás.) */
  function largar(parte, ponto) {
    const lugar = ronda.partes.find((p) => !colocadas.includes(p.id) && estaPorCima(ponto, lugares.current[p.id]))
    if (lugar) tentar(parte, lugar.id)
  }

  function tocarNoLugar(lugarId) {
    const parte = ronda.partes.find((p) => p.id === selecionada)
    if (parte) tentar(parte, lugarId)
  }

  if (!ronda) return null

  const url = imagemDaFigura(ronda.figura)
  const feito = colocadas.length === ronda.partes.length

  return (
    <>
      {/* O modelo: a figura inteira */}
      <motion.div
        key={`modelo-${numero}`}
        className={styles.modelo}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      >
        <img src={url} alt="" draggable="false" />
      </motion.div>

      {/* O tabuleiro: os lugares vazios (o contorno tracejado de cada parte) e as partes já postas */}
      <div
        className={`${styles.tabuleiro} ${feito ? styles.tabuleiroFeito : ''}`}
        style={{ width: `${TABULEIRO.largura}cqw`, height: `${TABULEIRO.altura}cqw` }}
      >
        {ronda.partes.map((parte) => {
          const certa = colocadas.includes(parte.id)
          const abana = erro?.id === parte.id
          const recorte = `lugar-${numero}-${parte.id}`
          return certa ? (
            <motion.span
              key={`${numero}-${parte.id}`}
              className={styles.posta}
              style={caixaNoTabuleiro(parte, TABULEIRO)}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
            >
              <DesenhoDaParte id={`posta-${numero}-${parte.id}`} url={url} parte={parte} tabuleiro={TABULEIRO} />
            </motion.span>
          ) : (
            <motion.button
              key={abana ? `${parte.id}-${erro.vez}` : `${numero}-${parte.id}`}
              type="button"
              className={`${styles.lugar} ${selecionada ? styles.aEspera : ''}`}
              // Só se toca dentro da forma da peça (as caixas dos vizinhos sobrepõem-se)
              style={{ ...caixaNoTabuleiro(parte, TABULEIRO), clipPath: `url(#${recorte})`, WebkitClipPath: `url(#${recorte})` }}
              onClick={() => tocarNoLugar(parte.id)}
              aria-label="Lugar vazio"
              animate={abana ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
              transition={{ duration: 0.45 }}
            >
              <Recorte id={recorte} parte={parte} />
              <Contorno parte={parte} className={styles.contornoVazio} />
              {/* O retângulo da parte: para saber se a parte largada caiu aqui */}
              <span
                ref={(el) => {
                  lugares.current[parte.id] = el
                }}
                className={styles.alvo}
                style={retanguloNaCaixa(parte)}
              />
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!', boa: 'Isso!' }} className={styles.mensagem} />

      {feito && <Festa semente={`puzzle-${numero}`} origem={{ x: 50, y: 40 }} />}

      {/* As partes espalhadas (cada uma rodada um pouco) */}
      {ronda.partes.map(
        (parte, i) =>
          !colocadas.includes(parte.id) && (
            <motion.button
              key={`${numero}-${parte.id}`}
              type="button"
              className={`${styles.parte} ${selecionada === parte.id ? styles.selecionada : ''}`}
              style={{ left: `${parte.solta.x}cqw`, top: `${parte.solta.y}cqw`, ...tamanhoDaCaixa(parte, TABULEIRO) }}
              aria-label="Parte do puzzle"
              aria-pressed={selecionada === parte.id}
              drag
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ scale: 1, rotate: 0, zIndex: 5 }}
              onDragEnd={(evento, info) => largar(parte, info.point)}
              onTap={() => setSelecionada((s) => (s === parte.id ? null : parte.id))}
              initial={{ opacity: 0, scale: SOLTA * 0.6, rotate: parte.solta.rodar }}
              animate={{ opacity: 1, scale: SOLTA, rotate: parte.solta.rodar }}
              transition={{ delay: 0.3 + i * 0.08 }}
            >
              <DesenhoDaParte id={`solta-${numero}-${parte.id}`} url={url} parte={parte} tabuleiro={TABULEIRO} />
            </motion.button>
          ),
      )}
    </>
  )
}

export default JogoPuzzle
