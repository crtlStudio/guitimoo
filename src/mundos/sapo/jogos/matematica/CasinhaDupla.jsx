import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import { opcoesDaResposta } from './regras/cartao'
import styles from './CasinhaDupla.module.css'

/** Tempo a festejar antes da conta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/**
 * O centro de cada círculo, em cqw do palco (100 × 56,25), como no desenho:
 *                 topo
 *               /      \
 *           meio   +   direita        (azul: a 2.ª conta)
 *          /     \
 *     esquerda − baixo                (a 1.ª conta)
 */
const NOS = {
  topo: { x: 48, y: 14.5 },
  meio: { x: 31, y: 30 },
  direita: { x: 64, y: 30 },
  esquerda: { x: 14, y: 45.5 },
  baixo: { x: 48, y: 45.5 },
}

/** As linhas de cada conta: [de, até] */
const LINHAS_DA_1A = [
  ['meio', 'esquerda'],
  ['meio', 'baixo'],
]
const LINHAS_DA_2A = [
  ['topo', 'meio'],
  ['topo', 'direita'],
]

/** left/top de um ponto em cqw. */
const sitio = ({ x, y }) => ({ left: `${x}cqw`, top: `${y}cqw` })

/**
 * Um círculo da casinha: com número, vazio (a piscar) ou com o número que
 * acabou de chegar (vindo da coluna, com o layoutId `voo`).
 */
function Circulo({ no, numero, azul = false, vazio = false, chegou = false, voo }) {
  return (
    <span
      className={`${styles.circulo} ${azul ? styles.azulContorno : ''} ${vazio ? styles.vazio : ''} ${chegou ? styles.certo : ''}`}
      style={sitio(NOS[no])}
    >
      {!vazio && !chegou && <span className={`${styles.numero} ${azul ? styles.azul : ''}`}>{numero}</span>}
      {chegou && (
        <motion.span layoutId={voo} className={`${styles.numero} ${styles.azul}`}>
          {numero}
        </motion.span>
      )}
      {vazio && (
        <motion.span
          className={styles.pisca}
          animate={{ opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}
    </span>
  )
}

/**
 * Casinha dupla (Difícil): duas contas encadeadas. Primeiro a de baixo
 * (5 − 2 = __, com o círculo do meio vazio); quando a criança acerta, aparece
 * a parte azul por cima (__ + 7 = __, o meio já preenchido) e a criança
 * descobre o de cima. Cada conta tem os seus 4 números, numa coluna à direita.
 *
 * Props: conta (de regras/casinha.js, tipo 'dupla'), aoAcertar(), aoErrar(),
 * aoProxima() (como nos outros jogos) e aoAcabar(certaAPrimeira): para o
 * JogoCasinha guardar a dificuldade.
 */
function CasinhaDupla({ conta, aoAcertar, aoErrar, aoProxima, aoAcabar }) {
  const [passo, setPasso] = useState(0) // 0 = a conta de baixo; 1 = a de cima (azul)
  const [opcoes, setOpcoes] = useState(() => opcoesDaResposta(conta.respostas[0]))
  const [erradas, setErradas] = useState([]) // números errados nesta conta
  const [abana, setAbana] = useState(null) // { numero, vez }
  const [certo, setCerto] = useState(false) // as duas contas certas
  const [mensagem, setMensagem] = useState(null)

  const errouAlguma = useRef(false) // errou em alguma das duas contas?
  const temporizador = useRef(null)
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const resposta = conta.respostas[passo]
  const meioCerto = passo === 1 || certo

  function falar(tipo) {
    setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))
  }

  function tentar(numero) {
    if (certo || erradas.includes(numero)) return
    if (numero !== resposta) {
      errouAlguma.current = true
      aoErrar?.()
      setErradas((e) => [...e, numero])
      setAbana((a) => ({ numero, vez: (a?.vez ?? 0) + 1 }))
      falar('erro')
      return
    }
    if (passo === 0) {
      // A 1.ª está certa: aparece a parte azul e os números da 2.ª
      falar('boa')
      setPasso(1)
      setErradas([])
      setOpcoes(opcoesDaResposta(conta.respostas[1]))
      return
    }
    setCerto(true)
    falar('fim')
    aoAcabar?.(!errouAlguma.current)
    const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
    if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
  }


  // O número certo voa para o círculo vazio (o mesmo layoutId nos dois)
  const idDoVoo = (p) => `dupla-${conta.chave}-${p}`
  // A ajuda: o dedo toca no meio da coluna dos números (entre os do meio, nunca na resposta)
  const gesto = certo ? null : { chave: `opcoes-${passo}`, tipo: 'tocar', em: () => document.querySelector('[data-opcoes-dupla]') }

  const linha = ([de, ate], azul) => (
    <line
      key={`${de}-${ate}`}
      className={`${styles.linha} ${azul ? styles.linhaAzul : ''}`}
      x1={NOS[de].x}
      y1={NOS[de].y}
      x2={NOS[ate].x}
      y2={NOS[ate].y}
    />
  )

  return (
    <>
      <DedoFantasma gesto={gesto} />

      <div
        className={styles.casinha}
        aria-label={
          passo === 0
            ? `${conta.a} menos ${conta.b} é ?`
            : `${conta.meio} mais ${conta.c} é ${certo ? conta.topo : '?'}`
        }
      >
        {/* As linhas (por trás dos círculos): as da 2.ª conta só aparecem depois */}
        <svg className={styles.linhas} viewBox="0 0 100 56.25" aria-hidden="true">
          {LINHAS_DA_1A.map((l) => linha(l, false))}
          <AnimatePresence>
            {meioCerto && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                {LINHAS_DA_2A.map((l) => linha(l, true))}
              </motion.g>
            )}
          </AnimatePresence>
        </svg>

        {/* A 1.ª conta: 5 − 2 = (meio) */}
        <Circulo no="esquerda" numero={conta.a} />
        <span className={styles.sinal} style={sitio({ x: (NOS.esquerda.x + NOS.baixo.x) / 2, y: NOS.baixo.y })} aria-hidden="true">
          −
        </span>
        <Circulo no="baixo" numero={conta.b} />
        <Circulo no="meio" numero={conta.meio} vazio={!meioCerto} chegou={meioCerto} voo={idDoVoo(0)} />

        {/* A 2.ª conta (azul): aparece quando a 1.ª está certa */}
        <AnimatePresence>
          {meioCerto && (
            <motion.div
              className={styles.parteAzul}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.3 }}
            >
              <span className={`${styles.sinal} ${styles.azul}`} style={sitio({ x: (NOS.meio.x + NOS.direita.x) / 2, y: NOS.direita.y })} aria-hidden="true">
                +
              </span>
              <Circulo no="direita" numero={conta.c} azul />
              <Circulo no="topo" numero={conta.topo} azul vazio={!certo} chegou={certo} voo={idDoVoo(1)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Os 4 números da conta atual, numa coluna à direita */}
      <div className={styles.opcoes} data-opcoes-dupla role="group" aria-label="Escolhe o número">
        {opcoes.map((numero, i) => {
          if (certo && numero === resposta) return <span key={`${passo}-${numero}`} className={styles.lugarVazio} />
          const errado = erradas.includes(numero)
          const aAbanar = abana?.numero === numero
          // Ao passar à 2.ª conta, o número certo da 1.ª já voou: os novos entram do zero
          return (
            <motion.button
              key={`${passo}-${aAbanar ? `${numero}-${abana.vez}` : numero}`}
              type="button"
              layoutId={numero === resposta ? idDoVoo(passo) : undefined}
              className={`${styles.opcao} ${passo === 1 ? styles.opcaoAzul : ''} ${errado ? styles.errado : ''}`}
              disabled={errado || certo}
              onClick={() => tentar(numero)}
              aria-label={`${numero}`}
              initial={aAbanar ? false : { opacity: 0, x: '3cqw' }}
              animate={aAbanar ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, x: '0cqw' }}
              transition={aAbanar ? { duration: 0.45 } : { delay: (passo === 1 ? 0.6 : 0.3) + i * 0.08 }}
              whileTap={errado || certo ? undefined : { scale: 0.9 }}
            >
              {numero}
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{ fim: 'Boa!', boa: 'Boa! Agora a de cima', erro: 'Quase! Tenta outra vez' }}
        className={styles.mensagem}
      />

      {certo && <Festa semente={`dupla-${conta.chave}`} origem={{ x: 45, y: 25 }} />}
    </>
  )
}

export default CasinhaDupla
