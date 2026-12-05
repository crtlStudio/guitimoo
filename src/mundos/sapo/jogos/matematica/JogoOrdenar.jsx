import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import DeDoisEmDois from './DeDoisEmDois'
import { criarMemoria } from '../../../../comum/sorteio/semRepetir'
import { COLUNAS, chaveDaOrdenacao, criarOrdenacao, eOProximo } from './regras/ordenar'
import { entreOsDoMeio } from './ajuda'
import styles from './JogoOrdenar.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2600

/** A última sequência (a seguinte é sempre outra, também no "Jogar outra vez"). */
const memoria = criarMemoria()

/** As cores do aro das fichas (uma por coluna, para ficarem alegres). */
const CORES = ['#e86fb0', '#4a90e2', '#3fa34d', '#f08b3e', '#9b6ad6']

/**
 * Ordenar os números (dentro da Matemática, no nível 2 da Ilha do Sapo): um
 * tabuleiro de madeira (casas claras e escuras, como um tabuleiro de xadrez)
 * com casas vazias e, por baixo, fichas com os números baralhados. A criança
 * toca nas fichas por ordem: a certa voa para a casa seguinte; uma errada
 * abana e pode tentar outra vez. Com o tabuleiro cheio: festa!
 * Uma pergunta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos)
 */
function JogoOrdenar({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const [pergunta] = useState(() => memoria.sortear(() => criarOrdenacao(escalao), chaveDaOrdenacao))
  const [postos, setPostos] = useState(1) // quantos números já estão no tabuleiro (o primeiro já vem posto)
  const [abana, setAbana] = useState(null) // { numero, vez }: a ficha errada que abana
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const temporizador = useRef(null)

  // Ao sair, cancela a passagem para a pergunta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const { sequencia, fichas } = pergunta
  const cheio = postos === sequencia.length
  const linhas = Math.ceil(sequencia.length / COLUNAS)
  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  function tentar(numero) {
    if (cheio) return
    if (eOProximo(pergunta, postos, numero)) {
      const agora = postos + 1
      setPostos(agora)
      if (agora === sequencia.length) {
        falar('fim')
        const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
        if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
      }
    } else {
      aoErrar?.() // o som do erro (e esta pergunta já não conta como "à primeira")
      setAbana((a) => ({ numero, vez: (a?.vez ?? 0) + 1 }))
      falar('erro')
    }
  }

  // A ajuda (3 s parada): o dedo toca entre as fichas do meio (nunca na certa)
  const gesto = cheio ? null : { chave: 'ordenar', tipo: 'tocar', em: () => entreOsDoMeio('[data-fichas-ordenar]') }
  const cor = (numero) => CORES[sequencia.indexOf(numero) % COLUNAS]

  return (
    <>
      <DedoFantasma gesto={gesto} />

      {/* O tabuleiro de madeira: as casas, por ordem (da esquerda para a direita, de cima para baixo) */}
      <motion.div
        className={`${styles.tabuleiro} ${linhas === 1 ? styles.umaLinha : ''}`}
        style={{ '--colunas': COLUNAS }}
        initial={{ opacity: 0, y: '-2cqw' }}
        animate={{ opacity: 1, y: '0cqw' }}
        aria-label="Põe os números por ordem"
      >
        {sequencia.map((numero, i) => {
          const escura = (Math.floor(i / COLUNAS) + (i % COLUNAS)) % 2 === 1
          const posto = i < postos
          const proxima = i === postos
          return (
            <span key={numero} className={`${styles.casa} ${escura ? styles.escura : ''}`}>
              {posto && (
                <motion.span layoutId={`ficha-${numero}`} className={styles.ficha} style={{ '--aro': cor(numero) }}>
                  {numero}
                </motion.span>
              )}
              {/* A casa seguinte pisca devagar, a pedir o número */}
              {proxima && (
                <motion.span
                  className={styles.seguinte}
                  animate={{ opacity: [0.35, 1, 0.35] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                />
              )}
            </span>
          )
        })}
      </motion.div>

      {/* De 2 em 2 (pares ou ímpares): a etiqueta e o "filme" da mascote a saltar na reta */}
      {pergunta.tipo !== 'seguidos' && <DeDoisEmDois tipo={pergunta.tipo} />}

      {/* As fichas baralhadas: tocar na que vem a seguir */}
      <div
        className={`${styles.fichas} ${linhas === 1 ? styles.umaLinha : ''}`}
        style={{ '--colunas': COLUNAS }}
        data-fichas-ordenar
        role="group"
        aria-label="Escolhe o número seguinte"
      >
        {fichas.map((numero, i) => {
          const posto = sequencia.indexOf(numero) < postos
          if (posto) return <span key={numero} className={styles.fichaVazia} />
          const aAbanar = abana?.numero === numero
          return (
            <motion.button
              key={aAbanar ? `${numero}-${abana.vez}` : numero}
              type="button"
              layoutId={`ficha-${numero}`}
              className={`${styles.ficha} ${styles.fichaBotao}`}
              style={{ '--aro': cor(numero) }}
              onClick={() => tentar(numero)}
              aria-label={`${numero}`}
              initial={aAbanar ? false : { opacity: 0, y: '2cqw' }}
              animate={aAbanar ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: '0cqw' }}
              transition={aAbanar ? { duration: 0.45 } : { delay: 0.3 + i * 0.05 }}
              whileTap={{ scale: 0.9 }}
            >
              {numero}
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{ fim: 'Boa! Tudo por ordem!', erro: 'Esse ainda não! Qual vem a seguir?' }}
        className={styles.mensagem}
      />

      {cheio && <Festa semente={`ordenar-${sequencia[0]}-${fichas.join('')}`} origem={{ x: 50, y: 25 }} />}
    </>
  )
}

export default JogoOrdenar
