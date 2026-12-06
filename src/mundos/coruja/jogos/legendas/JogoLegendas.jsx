import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import { DESENHO, LEGENDA, criarRonda } from './regras/legendas'
import styles from './JogoLegendas.module.css'

const ESPERA_ENTRE_RONDAS = 1800 // milissegundos até ao desenho seguinte

// As imagens dos desenhos, pelo id (casa, corpo, ...)
const IMAGENS = Object.fromEntries(
  Object.entries(import.meta.glob('../../imagens/legendas/*.webp', { eager: true, import: 'default' })).map(
    ([caminho, url]) => [caminho.split('/').at(-1).replace('.webp', ''), url],
  ),
)

/** A imagem de um desenho, pelo id. */
export const imagemDoDesenho = (id) => IMAGENS[id]

// Os desenhos e as palavras que já saíram (ficam entre jogos: a regra de ouro)
let recentes = []
let anteriores = []

/** Diz se o ponto (onde o dedo largou) está por cima da caixa do elemento. */
function estaPorCima(ponto, elemento) {
  const caixa = elemento?.getBoundingClientRect()
  if (!caixa) return false
  const x = ponto.x - window.scrollX
  const y = ponto.y - window.scrollY
  return x >= caixa.left && x <= caixa.right && y >= caixa.top && y <= caixa.bottom
}

/** Uma palavra; no Fácil, com a primeira letra a vermelho. */
export function Palavra({ palavra, inicialVermelha }) {
  if (!inicialVermelha) return palavra
  return (
    <>
      <span className={styles.vermelha}>{palavra[0]}</span>
      {palavra.slice(1)}
    </>
  )
}

/**
 * As setas: de cada legenda até à parte do desenho (um SVG do tamanho do
 * ecrã, em cqw). `largura` e `altura` são as do ecrã ou da cena.
 */
export function Setas({ legendas, largura = 100, altura = 56.25, tamanhoDaLegenda = LEGENDA }) {
  return (
    <svg className={styles.setas} viewBox={`0 0 ${largura} ${altura}`} aria-hidden="true">
      <defs>
        <marker id="ponta-da-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="#3d2a12" />
        </marker>
      </defs>
      {legendas.map((l) => {
        const x = l.lado === 'esquerda' ? l.x + tamanhoDaLegenda.largura : l.x
        const y = l.y + tamanhoDaLegenda.altura / 2
        return (
          <g key={l.palavra}>
            <line x1={x} y1={y} x2={l.ponto.x} y2={l.ponto.y} markerEnd="url(#ponta-da-seta)" />
            <circle cx={l.ponto.x} cy={l.ponto.y} r={0.5} />
          </g>
        )
      })}
    </svg>
  )
}

/**
 * As Legendas: em cima, as palavras baralhadas; ao centro, o desenho, com
 * setas para algumas partes; dos lados, os espaços para as palavras. A criança
 * arrasta cada palavra para o seu espaço (ou toca na palavra e depois no espaço).
 * O desenho inteiro conta como uma pergunta: as 5 estrelas só vêm se não errar
 * nenhum espaço. Com tudo legendado, vem o desenho seguinte.
 * Props: escalao, aoAcertar() e aoErrar() (avisam a página: sons e estrelas).
 */
function JogoLegendas({ escalao, aoAcertar, aoErrar }) {
  const [ronda, setRonda] = useState(null) // { desenho, legendas, palavras }
  const [numero, setNumero] = useState(0) // conta os desenhos
  const [postas, setPostas] = useState([]) // as palavras já no seu espaço
  const [selecionada, setSelecionada] = useState(null) // a palavra tocada
  const [erro, setErro] = useState(null) // { palavra, vez }: o espaço que abana
  const [mensagem, setMensagem] = useState(null)
  const espacos = useRef({}) // os elementos dos espaços, para saber onde se largou
  const temporizador = useRef(null)
  const inicialVermelha = escalao === '3-4'

  function novaRonda() {
    const nova = criarRonda(escalao, recentes, anteriores)
    recentes = nova.recentes
    anteriores = nova.palavras
    setRonda(nova)
    setPostas([])
    setSelecionada(null)
    setErro(null)
    setMensagem(null)
    setNumero((n) => n + 1)
  }

  // O primeiro desenho, ao abrir (só uma vez, mesmo que o efeito corra duas)
  const jaComecou = useRef(false)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    novaRonda()
  }, [])

  // Ao sair do jogo, cancela a passagem automática para o desenho seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  /** A criança pôs a palavra num espaço (a arrastar ou a tocar); `espaco` = a palavra certa desse espaço. */
  function tentar(palavra, espaco) {
    if (postas.includes(espaco)) return
    if (palavra !== espaco) {
      aoErrar?.()
      setErro((anterior) => ({ palavra: espaco, vez: (anterior?.vez ?? 0) + 1 }))
      setMensagem((anterior) => ({ tipo: 'erro', vez: (anterior?.vez ?? 0) + 1 }))
      setSelecionada(null)
      return
    }
    const novas = [...postas, palavra]
    const feito = novas.length === ronda.legendas.length
    // Só o desenho todo conta para o jogo (true = era o último: vem aí o ecrã
    // de fim); uma palavra certa antes disso só toca o som
    let acabou = false
    if (feito) acabou = aoAcertar?.()
    else tocarEfeito('certo')
    setPostas(novas)
    setSelecionada(null)
    setErro(null)
    setMensagem((anterior) => ({ tipo: feito ? 'fim' : 'boa', vez: (anterior?.vez ?? 0) + 1 }))
    if (feito && !acabou) temporizador.current = setTimeout(novaRonda, ESPERA_ENTRE_RONDAS)
  }

  /** Largou a palavra: em cima de que espaço? (Longe de todos: só volta para trás.) */
  function largar(palavra, ponto) {
    const legenda = ronda.legendas.find((l) => !postas.includes(l.palavra) && estaPorCima(ponto, espacos.current[l.palavra]))
    if (legenda) tentar(palavra, legenda.palavra)
  }

  function tocarNoEspaco(espaco) {
    if (selecionada) tentar(selecionada, espaco)
  }

  if (!ronda) return null

  const feito = postas.length === ronda.legendas.length

  return (
    <>
      {/* O desenho */}
      <motion.img
        key={`desenho-${numero}`}
        className={styles.desenho}
        src={imagemDoDesenho(ronda.desenho.id)}
        alt=""
        draggable="false"
        style={{ left: `${DESENHO.x}cqw`, top: `${DESENHO.y}cqw`, width: `${DESENHO.tamanho}cqw`, height: `${DESENHO.tamanho}cqw` }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
      />

      <Setas key={`setas-${numero}`} legendas={ronda.legendas} />

      {/* Os espaços para as palavras, dos dois lados */}
      {ronda.legendas.map((legenda) => {
        const posta = postas.includes(legenda.palavra)
        const abana = erro?.palavra === legenda.palavra
        return (
          <motion.button
            key={abana ? `${legenda.palavra}-${erro.vez}` : `${numero}-${legenda.palavra}`}
            ref={(el) => {
              espacos.current[legenda.palavra] = el
            }}
            type="button"
            className={`${styles.espaco} ${posta ? styles.espacoCerto : ''} ${selecionada && !posta ? styles.aEspera : ''}`}
            style={{ left: `${legenda.x}cqw`, top: `${legenda.y}cqw`, width: `${LEGENDA.largura}cqw`, height: `${LEGENDA.altura}cqw` }}
            onClick={() => tocarNoEspaco(legenda.palavra)}
            aria-label={posta ? legenda.palavra : 'Espaço vazio'}
            animate={abana ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
            transition={{ duration: 0.45 }}
          >
            {posta ? (
              <motion.span className={styles.palavraPosta} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
                <Palavra palavra={legenda.palavra} inicialVermelha={inicialVermelha} />
              </motion.span>
            ) : (
              // No Fácil, o espaço vazio mostra a primeira letra da sua palavra (a ajuda)
              inicialVermelha && <span className={`${styles.palavraPosta} ${styles.vermelha}`}>{legenda.palavra[0]}</span>
            )}
          </motion.button>
        )
      })}

      {/* As palavras, em cima */}
      <div className={styles.palavras} key={`palavras-${numero}`}>
        {ronda.palavras.map((palavra, i) =>
          postas.includes(palavra) ? (
            <span key={palavra} className={`${styles.palavra} ${styles.usada}`} aria-hidden="true">
              <Palavra palavra={palavra} inicialVermelha={inicialVermelha} />
            </span>
          ) : (
            <motion.button
              key={palavra}
              type="button"
              className={`${styles.palavra} ${selecionada === palavra ? styles.selecionada : ''}`}
              aria-pressed={selecionada === palavra}
              drag
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ scale: 1.1, zIndex: 5 }}
              onDragEnd={(evento, info) => largar(palavra, info.point)}
              onTap={() => setSelecionada((s) => (s === palavra ? null : palavra))}
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
            >
              <Palavra palavra={palavra} inicialVermelha={inicialVermelha} />
            </motion.button>
          ),
        )}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!', boa: 'Isso!' }} className={styles.mensagem} />

      {feito && <Festa semente={`legendas-${numero}`} origem={{ x: 50, y: 40 }} />}
    </>
  )
}

export default JogoLegendas
