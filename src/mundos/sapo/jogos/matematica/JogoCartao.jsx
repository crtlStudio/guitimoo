import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import { opcoesDaConta, partesDoCartao } from './regras/cartao'
import { lerProgresso, proximaConta, registarConta } from './regras/memoriaDoCartao'
import { entreOsDoMeio } from './ajuda'
import styles from './JogoCartao.module.css'

/** Tempo a festejar antes da conta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/**
 * Cartão das contas (dentro da Matemática, na Ilha do Sapo): um cartão com
 * uma conta com um espaço vazio (9 + 5 = __, 10 + __ = 17, __ × 2 = 4) e, por
 * baixo, 4 números. A criança toca no número certo: ele voa para o espaço
 * vazio e há festa. Se errar, o número abana e pode tentar outra vez.
 * A dificuldade sobe e desce sozinha (ver regras/cartao.js). No Fácil (3–4)
 * as contas são muito fáceis: só de mais, até 5.
 * Uma conta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos)
 */
function JogoCartao({ escalao, aoAcertar, aoErrar, aoProxima }) {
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
      setRonda({ conta, opcoes: opcoesDaConta(conta) })
    })
  }, [escalao])

  // Ao sair, cancela a passagem para a conta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null
  const { conta, opcoes } = ronda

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

  // O número certo voa para o espaço vazio: os dois têm o mesmo layoutId
  const idDoVoo = `cartao-resposta-${conta.chave}`

  // A ajuda (3 s parada) mostra COMO se faz, nunca a resposta: o dedo toca
  // entre os dois números do meio
  const gesto = certo ? null : { chave: 'opcoes', tipo: 'tocar', em: () => entreOsDoMeio('[data-opcoes-cartao]') }

  return (
    <>
      <DedoFantasma gesto={gesto} />

      {/* O cartão com a conta */}
      <motion.div
        className={styles.cartao}
        initial={{ opacity: 0, y: '-3cqw', scale: 0.9 }}
        animate={{ opacity: 1, y: '0cqw', scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        aria-label={`${conta.vazio === 'primeiro' ? '?' : conta.a} ${conta.sinal} ${conta.vazio === 'segundo' ? '?' : conta.b} = ${conta.vazio === 'resultado' ? '?' : conta.resultado}`}
      >
        {partesDoCartao(conta).map((parte, i) => {
          if (parte.cor === null) {
            return (
              <span key={i} className={styles.sinal} aria-hidden="true">
                {parte.texto}
              </span>
            )
          }
          return (
            <span key={i} className={styles.parte} aria-hidden="true">
              {parte.vazio ? (
                <span className={`${styles.vazio} ${certo ? styles.certo : ''}`}>
                  {certo && (
                    <motion.span layoutId={idDoVoo} className={`${styles.numero} ${styles[parte.cor]}`}>
                      {conta.resposta}
                    </motion.span>
                  )}
                </span>
              ) : (
                <span className={`${styles.numero} ${styles[parte.cor]}`}>{parte.texto}</span>
              )}
            </span>
          )
        })}
      </motion.div>

      {/* Os 4 números para escolher */}
      <div className={styles.opcoes} data-opcoes-cartao role="group" aria-label="Escolhe o número">
        {opcoes.map((numero, i) => {
          // O certo, depois de escolhido, já está no cartão: fica aqui um lugar vazio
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
              <span className={styles.numeroOpcao}>{numero}</span>
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!', erro: 'Quase! Tenta outra vez' }} className={styles.mensagem} />

      {certo && <Festa semente={`cartao-${conta.chave}`} origem={{ x: 50, y: 30 }} />}
    </>
  )
}

export default JogoCartao
