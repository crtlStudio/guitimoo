import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import { opcoesDaConta } from './regras/casinha'
import { lerProgresso, proximaConta, registarConta } from './regras/memoriaDaCasinha'
import { entreOsDoMeio } from './ajuda'
import CasinhaDupla from './CasinhaDupla'
import styles from './JogoCasinha.module.css'

/** Tempo a festejar antes da conta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/** O centro de cada círculo, em cqw do palco (o palco tem 100 × 56,25). */
const CIRCULOS = {
  todo: { x: 50, y: 15 },
  esquerda: { x: 33, y: 32 },
  direita: { x: 67, y: 32 },
}

/** A cor de cada círculo (como no cartão: as partes azul e verde, o todo laranja). */
const CORES = { todo: 'laranja', esquerda: 'azul', direita: 'verde' }

/**
 * Casinha dos números (dentro da Matemática, na Ilha do Sapo): um número em
 * cima (o todo) liga-se a dois em baixo (as partes): 5 + __ = 10. Um círculo
 * está vazio e, por baixo, há 4 números. A criança toca no número certo: ele
 * voa para o círculo vazio, as linhas ficam verdes e há festa. Se errar, o
 * número abana e pode tentar outra vez. A dificuldade sobe e desce sozinha
 * (ver regras/casinha.js). No Fácil (3–4), muito fáceis (de 2 a 5). No Difícil, 2 em
 * cada 3 são casinhas duplas (ver CasinhaDupla.jsx).
 * Uma conta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos)
 */
function JogoCasinha({ escalao, aoAcertar, aoErrar, aoProxima }) {
  // A conta desta pergunta: { conta, opcoes } — null enquanto lê o telemóvel
  const [ronda, setRonda] = useState(null)
  const [erradas, setErradas] = useState([]) // números já tentados e errados
  const [abana, setAbana] = useState(null) // { numero, vez }: o número errado que abana
  const [certo, setCerto] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }

  const progresso = useRef(null) // nível e histórico (guardados no telemóvel)
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // Lê a dificuldade do telemóvel e sorteia a conta (o jaComecou evita fazê-lo duas vezes)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    lerProgresso(escalao).then((p) => {
      const { conta, progresso: novo } = proximaConta(escalao, p)
      progresso.current = novo
      // (a casinha dupla escolhe os seus números sozinha, uma conta de cada vez)
      setRonda({ conta, opcoes: conta.tipo === 'dupla' ? [] : opcoesDaConta(conta, escalao, novo.nivel) })
    })
  }, [escalao])

  // Ao sair, cancela a passagem para a conta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null
  const { conta, opcoes } = ronda

  // Difícil: a casinha dupla (duas contas encadeadas) tem o seu próprio ecrã
  if (conta.tipo === 'dupla') {
    return (
      <CasinhaDupla
        conta={conta}
        aoAcertar={aoAcertar}
        aoErrar={aoErrar}
        aoProxima={aoProxima}
        aoAcabar={(certaAPrimeira) => {
          progresso.current = registarConta(escalao, progresso.current, certaAPrimeira)
        }}
      />
    )
  }

  function falar(tipo) {
    setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))
  }

  function tentar(numero) {
    if (certo || erradas.includes(numero)) return
    if (numero === conta.resposta) {
      setCerto(true)
      falar('fim')
      progresso.current = registarConta(escalao, progresso.current, erradas.length === 0)
      const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
      if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
    } else {
      aoErrar?.()
      setErradas((e) => [...e, numero])
      setAbana((a) => ({ numero, vez: (a?.vez ?? 0) + 1 }))
      falar('erro')
    }
  }

  // O número certo voa para o círculo vazio: os dois têm o mesmo layoutId
  const idDoVoo = `casinha-resposta-${conta.chave}`
  // A ajuda (3 s parada): o dedo toca entre os dois números do meio (nunca na resposta)
  const gesto = certo ? null : { chave: 'opcoes', tipo: 'tocar', em: () => entreOsDoMeio('[data-opcoes-casinha]') }
  const sitio = ({ x, y }) => ({ left: `${x}cqw`, top: `${y}cqw` })
  const texto = (lugar) => (conta.vazio === lugar ? '?' : conta[lugar])

  return (
    <>
      <DedoFantasma gesto={gesto} />

      <motion.div
        className={styles.casinha}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        aria-label={`${texto('todo')} é ${texto('esquerda')} mais ${texto('direita')}`}
      >
        {/* As linhas do todo até cada parte (por trás dos círculos) */}
        <svg className={styles.linhas} viewBox="0 0 100 56.25" aria-hidden="true">
          {['esquerda', 'direita'].map((parte) => (
            <line
              key={parte}
              className={`${styles.linha} ${certo ? styles.linhaCerta : ''}`}
              x1={CIRCULOS.todo.x}
              y1={CIRCULOS.todo.y}
              x2={CIRCULOS[parte].x}
              y2={CIRCULOS[parte].y}
            />
          ))}
        </svg>

        <span className={styles.mais} style={sitio({ x: 50, y: CIRCULOS.esquerda.y })} aria-hidden="true">
          +
        </span>

        {/* Os três círculos: o vazio é tracejado e fica verde quando está certo */}
        {Object.entries(CIRCULOS).map(([lugar, centro]) => {
          const vazio = conta.vazio === lugar
          return (
            <span
              key={lugar}
              className={`${styles.circulo} ${lugar === 'todo' ? styles.todo : ''} ${vazio ? styles.vazio : ''} ${vazio && certo ? styles.certo : ''}`}
              style={sitio(centro)}
              aria-hidden="true"
            >
              {!vazio && <span className={`${styles.numero} ${styles[CORES[lugar]]}`}>{conta[lugar]}</span>}
              {vazio && certo && (
                <motion.span layoutId={idDoVoo} className={`${styles.numero} ${styles[CORES[lugar]]}`}>
                  {conta.resposta}
                </motion.span>
              )}
              {/* O círculo vazio pisca devagar, a pedir um número */}
              {vazio && !certo && (
                <motion.span
                  className={styles.pisca}
                  animate={{ opacity: [0.15, 0.55, 0.15] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              )}
            </span>
          )
        })}
      </motion.div>

      {/* Os 4 números para escolher */}
      <div className={styles.opcoes} data-opcoes-casinha role="group" aria-label="Escolhe o número">
        {opcoes.map((numero, i) => {
          if (certo && numero === conta.resposta) return <span key={numero} className={styles.lugarVazio} />
          const errado = erradas.includes(numero)
          const aAbanar = abana?.numero === numero
          return (
            <motion.button
              key={aAbanar ? `${numero}-${abana.vez}` : numero}
              type="button"
              layoutId={numero === conta.resposta ? idDoVoo : undefined}
              className={`${styles.opcao} ${errado ? styles.errado : ''}`}
              disabled={errado || certo}
              onClick={() => tentar(numero)}
              aria-label={`${numero}`}
              initial={aAbanar ? false : { opacity: 0, y: '3cqw' }}
              animate={aAbanar ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: '0cqw' }}
              transition={aAbanar ? { duration: 0.45 } : { delay: 0.3 + i * 0.08 }}
              whileTap={errado || certo ? undefined : { scale: 0.9 }}
            >
              {numero}
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!', erro: 'Quase! Tenta outra vez' }} className={styles.mensagem} />

      {certo && <Festa semente={`casinha-${conta.chave}`} origem={{ x: 50, y: 30 }} />}
    </>
  )
}

export default JogoCasinha
