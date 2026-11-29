import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import { imagemDaZona } from './imagensDosQuadros'
import { criarPuzzle, estiloDaPeca as estiloDaPecaNaImagem, margemDaPeca, medidasDaPeca } from './regras/puzzle'
import { entreOsDoMeio } from './ajuda'
import styles from './JogoPuzzle.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2800

/** O tabuleiro (cqw do palco, que tem 100 × 56,25): largura; a altura é 16:9. */
const TABULEIRO = 46
/** O espaço das peças soltas, à direita do tabuleiro (cqw): largura e altura (ver .pecas no CSS). */
const ESPACO_AO_LADO = { largura: 42, altura: 42, entre: 1.4, escalaMaxima: 0.8 }
/**
 * No telemóvel (ecrã baixo, ver o @media de .pecas no CSS): as peças soltas
 * têm mais altura e ficam maiores, para serem fáceis de agarrar.
 */
const ESPACO_NO_TELEMOVEL = { largura: 42, altura: 47.5, entre: 1, escalaMaxima: 0.95 }
const TELEMOVEL = '(max-height: 500px)'

/**
 * Como arrumar as peças soltas à direita: em 2 ou 3 colunas, a que as deixa
 * maiores sem sair do espaço. Devolve { colunas, escala }. As caixas das
 * peças contam com as orelhas (a margem à volta).
 */
function arrumacaoAoLado(puzzle, espaco) {
  const caixa = medidasDaPeca(puzzle, puzzle.pecas[0], TABULEIRO)
  const largura = caixa.largura + 2 * caixa.margem
  const altura = caixa.altura + 2 * caixa.margem
  const quantas = puzzle.pecas.length
  let melhor = { colunas: 3, escala: 0 }
  for (const colunas of [2, 3]) {
    const linhas = Math.ceil(quantas / colunas)
    const escala = Math.min(
      espaco.escalaMaxima,
      (espaco.largura - (colunas - 1) * espaco.entre) / (colunas * largura),
      (espaco.altura - (linhas - 1) * espaco.entre) / (linhas * altura),
    )
    if (escala > melhor.escala) melhor = { colunas, escala }
  }
  return melhor
}
/** Com menos peças (Fácil), a imagem do puzzle aparece clarinha no tabuleiro, para ajudar. */
const GUIA = { '3-4': 0.35, '5-6': 0.25, '7-8': 0.12 }

/**
 * O que saiu nos puzzles anteriores (enquanto a app está aberta, também no
 * "Jogar outra vez"): as imagens e a última zona. A regra de ouro: o puzzle
 * seguinte é sempre de outra imagem e de outra zona.
 */
let antes = { imagens: [], zona: null }

/** Diz se o ponto (coordenadas do ecrã: o centro da peça largada) está por cima do elemento. */
function estaPorCima(ponto, elemento) {
  const caixa = elemento?.getBoundingClientRect()
  if (!caixa) return false
  return ponto.x >= caixa.left && ponto.x <= caixa.right && ponto.y >= caixa.top && ponto.y <= caixa.bottom
}

/** A imagem de um puzzle (a da sua zona: ver imagensDosQuadros.js). */
const imagemDe = (puzzle) => imagemDaZona(puzzle.zona)

/** O estilo de uma peça (o seu bocado da imagem do puzzle); ao lado, `escala` < 1. */
const estiloDaPeca = (puzzle, peca, escala = 1) => estiloDaPecaNaImagem(puzzle, peca, TABULEIRO, imagemDe(puzzle), escala)

/**
 * O Puzzle (dentro da Matemática, no nível 2 da Ilha do Sapo): um bocado da
 * imagem da ilha (a casa, o cais, os legos...) cortado em peças: 3 no Fácil,
 * 4 no Médio, 6 no Difícil. As peças estão baralhadas à direita; a criança
 * arrasta cada uma para o seu lugar no tabuleiro (a imagem aparece clarinha
 * por baixo, para ajudar). No lugar certo, encaixa; num lugar errado, volta e
 * abana. Com todas no sítio: festa! Uma pergunta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos)
 */
function JogoPuzzle({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const [puzzle] = useState(() => criarPuzzle(escalao, Math.random, antes))
  // Lembra a imagem e a zona do puzzle que APARECEU (a seguinte é sempre de
  // outra imagem: ver escolherZona). Num efeito, e não ao criar: em
  // desenvolvimento o React cria o estado duas vezes, mas só um aparece.
  useEffect(() => {
    if (antes.zona === puzzle.zona.nome) return // já lembrado (o efeito corre 2 vezes em desenvolvimento)
    antes = { imagens: [...antes.imagens, puzzle.zona.imagem].slice(-5), zona: puzzle.zona.nome }
  }, [puzzle])
  const [postas, setPostas] = useState([]) // os ids das peças já no sítio
  const [abana, setAbana] = useState(null) // { id, vez }: a peça errada que abana
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const lugares = useRef({}) // os lugares do tabuleiro, pelo id da peça
  const temporizador = useRef(null)

  // Ao sair, cancela a passagem para a pergunta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const { colunas, linhas, pecas, baralhadas } = puzzle
  const [telemovel] = useState(() => window.matchMedia?.(TELEMOVEL).matches ?? false)
  const espaco = telemovel ? ESPACO_NO_TELEMOVEL : ESPACO_AO_LADO
  const aoLado = arrumacaoAoLado(puzzle, espaco) // { colunas, escala } das peças soltas
  const acabou = postas.length === pecas.length
  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  /** Largou a peça `id`: no seu lugar encaixa; noutro lugar vazio, é erro; fora, volta sem erro. */
  function largar(id, ponto) {
    if (acabou) return
    if (estaPorCima(ponto, lugares.current[id])) {
      const agora = [...postas, id]
      setPostas(agora)
      if (agora.length === pecas.length) {
        falar('fim')
        const ultima = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
        if (!ultima) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
      }
      return
    }
    const outroLugar = pecas.some((p) => p.id !== id && !postas.includes(p.id) && estaPorCima(ponto, lugares.current[p.id]))
    if (outroLugar) {
      aoErrar?.()
      setAbana((a) => ({ id, vez: (a?.vez ?? 0) + 1 }))
      falar('erro')
    }
  }

  // ---------- O arrasto (feito à mão) ----------
  // A peça segue o dedo livremente, por todo o ecrã: uma cópia, do tamanho
  // do lugar no tabuleiro, desenhada no <body> (fora do jogo, que está
  // escalado para caber no ecrã: assim acompanha o dedo exatamente).
  // { id, x, y: onde está o dedo; fx, fy: onde se agarrou a peça (0 a 1);
  //   largura, altura: da caixa da peça no tabuleiro, com as orelhas (px);
  //   cqw: quantos px tem 1cqw }
  const [arrasto, setArrasto] = useState(null)
  const arrastoAgora = useRef(null) // o mesmo, sempre atualizado (para o largar)

  function agarrar(evento, id) {
    if (acabou || evento.button > 0) return
    evento.preventDefault()
    const lugar = lugares.current[id]?.getBoundingClientRect()
    const caixa = evento.currentTarget.getBoundingClientRect()
    if (!lugar) return
    const cqw = lugar.width / (TABULEIRO / colunas)
    const margem = margemDaPeca(puzzle, pecas[id], TABULEIRO) * cqw // as orelhas, em px
    const novo = {
      id,
      x: evento.clientX,
      y: evento.clientY,
      fx: (evento.clientX - caixa.left) / caixa.width,
      fy: (evento.clientY - caixa.top) / caixa.height,
      largura: lugar.width + 2 * margem,
      altura: lugar.height + 2 * margem,
      cqw,
    }
    arrastoAgora.current = novo
    setArrasto(novo)
  }

  // Enquanto se arrasta: segue o dedo; ao largar, vê onde ficou o CENTRO da peça
  useEffect(() => {
    if (!arrasto) return
    function mexer(evento) {
      arrastoAgora.current = { ...arrastoAgora.current, x: evento.clientX, y: evento.clientY }
      setArrasto(arrastoAgora.current)
    }
    function soltar() {
      const a = arrastoAgora.current
      arrastoAgora.current = null
      setArrasto(null)
      if (!a) return
      const centro = {
        x: a.x - a.fx * a.largura + a.largura / 2,
        y: a.y - a.fy * a.altura + a.altura / 2,
      }
      largar(a.id, centro)
    }
    window.addEventListener('pointermove', mexer)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', soltar)
    return () => {
      window.removeEventListener('pointermove', mexer)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', soltar)
    }
    // Só quando começa/acaba um arrasto (o resto lê-se das refs)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrasto?.id])

  // A ajuda (3 s parada): o dedo vai das peças até ao tabuleiro (sem dizer qual é qual)
  const gesto = acabou
    ? null
    : {
        chave: `puzzle-${postas.length}`,
        tipo: 'arrastar',
        de: () => entreOsDoMeio('[data-pecas-puzzle]'),
        para: () => lugares.current[pecas.find((p) => !postas.includes(p.id))?.id],
      }

  return (
    <>
      <DedoFantasma gesto={gesto} />

      {/* O cavalete de madeira, por trás da tela */}
      <motion.span className={styles.cavalete} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />

      {/* A tela de pintura: o esboço da imagem por baixo e os lugares das peças */}
      <motion.div
        className={styles.tabuleiro}
        style={{ width: `${TABULEIRO}cqw`, '--colunas': colunas, '--linhas': linhas }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        aria-label="Puzzle: um quadro para pintar"
      >
        <span
          className={styles.guia}
          style={{
            backgroundImage: `url("${imagemDe(puzzle)}")`,
            backgroundSize: `${(100 * 100) / puzzle.zona.largura}% auto`,
            backgroundPosition: `${(puzzle.zona.x / (100 - puzzle.zona.largura || 1)) * 100}% ${(puzzle.zona.y / (100 - puzzle.zona.largura || 1)) * 100}%`,
            opacity: acabou ? 0 : GUIA[escalao] ?? GUIA['3-4'],
          }}
        />
        {pecas.map((peca) => (
          <span
            key={peca.id}
            ref={(elemento) => {
              lugares.current[peca.id] = elemento
            }}
            className={`${styles.lugar} ${acabou ? styles.lugarAcabado : ''}`}
          >
            {/* A peça posta: a caixa (com as orelhas) sai um bocadinho da casa */}
            {postas.includes(peca.id) && (
              <motion.span
                className={styles.pecaPosta}
                style={{ left: `${-margemDaPeca(puzzle, peca, TABULEIRO)}cqw`, top: `${-margemDaPeca(puzzle, peca, TABULEIRO)}cqw` }}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                <span className={styles.peca} style={estiloDaPeca(puzzle, peca)} />
              </motion.span>
            )}
          </span>
        ))}
      </motion.div>

      {/* As peças baralhadas, à direita: arrastar cada uma para o seu lugar */}
      <div
        className={styles.pecas}
        style={{ '--colunas': aoLado.colunas, gap: `${espaco.entre}cqw` }}
        data-pecas-puzzle
        role="group"
        aria-label="As peças do puzzle"
      >
        {baralhadas.map((id) => {
          const peca = pecas[id]
          const estilo = estiloDaPeca(puzzle, peca, aoLado.escala)
          if (postas.includes(id)) return <span key={id} style={{ width: estilo.width, height: estilo.height }} />
          const aAbanar = abana?.id === id
          return (
            <motion.button
              key={aAbanar ? `${id}-${abana.vez}` : id}
              type="button"
              className={styles.pecaSolta}
              aria-label={`Peça ${id + 1}`}
              onPointerDown={(evento) => agarrar(evento, id)}
              // Enquanto está no dedo, a peça daqui fica escondida (quem se vê é a cópia)
              data-no-dedo={arrasto?.id === id || undefined}
              initial={aAbanar ? false : { opacity: 0, y: '2cqw' }}
              animate={aAbanar ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: '0cqw' }}
              transition={aAbanar ? { duration: 0.45 } : { delay: 0.3 + id * 0.06 }}
            >
              {/* A peça recortada (a máscara); a sombra fica no botão, que não é recortado */}
              <span className={styles.peca} style={estilo} />
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{ fim: 'Boa! O puzzle está feito!', erro: 'Essa peça não é dali. Tenta outro sítio!' }}
        className={styles.mensagem}
      />

      {/* A peça no dedo: no <body>, por cima de tudo. O invólucro tem a largura
          do jogo em px e é um "contentor", para os cqw da peça serem os do jogo */}
      {arrasto &&
        createPortal(
          <div className={styles.noDedo} style={{ width: `${arrasto.cqw * 100}px` }}>
            <span
              className={styles.pecaNoDedo}
              style={{
                left: `${arrasto.x - arrasto.fx * arrasto.largura}px`,
                top: `${arrasto.y - arrasto.fy * arrasto.altura}px`,
              }}
            >
              <span className={styles.peca} style={estiloDaPeca(puzzle, pecas[arrasto.id])} />
            </span>
          </div>,
          document.body,
        )}

      {acabou && <Festa semente={`puzzle-${puzzle.zona.nome}-${baralhadas.join('')}`} origem={{ x: 30, y: 40 }} />}
    </>
  )
}

export default JogoPuzzle
