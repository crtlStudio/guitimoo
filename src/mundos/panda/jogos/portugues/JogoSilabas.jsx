import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'
import { NIVEIS_DAS_SILABAS, caixaCerta, palavraDasSilabas } from './regras/silabas'
import letras from './Jogo34.module.css'
import styles from './JogoSilabas.module.css'

/** As cores das bolas dos números, pela ordem. */
const CORES = ['#e5483f', '#2f80d8', '#f2a705', '#8e5bd0', '#f07c1b']

/** Se o ponto (onde o dedo largou) está em cima do elemento. */
function estaNo(elemento, { x, y }) {
  const c = elemento.getBoundingClientRect()
  const [px, py] = [x - window.scrollX, y - window.scrollY]
  return px >= c.left && px <= c.right && py >= c.top && py <= c.bottom
}

/** Tempo a ver a palavra dividida antes da ronda seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2600

/**
 * "Conta as sílabas": a imagem e a palavra; a criança toca no número de
 * sílabas. Ao acertar, a palavra divide-se nas suas sílabas.
 * No Difícil há um 2.º desafio: as bolas dos números vão para a esquerda e
 * aparecem caixas vazias, uma por sílaba, para onde leva as letras da palavra.
 * Uma letra já posta pode mudar de caixa, ou voltar à palavra.
 * Só ganha a ronda depois dos dois.
 * Uma ronda só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima()
 */
function JogoSilabas({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const { lista, opcoes, formar = false } = NIVEIS_DAS_SILABAS[escalao] ?? NIVEIS_DAS_SILABAS['3-4']
  const [ronda, setRonda] = useState(null) // { palavra, silabas } (null enquanto carrega)
  const [resposta, setResposta] = useState(null) // o último número tocado: { n, certa, vez }
  const [caixaDe, setCaixaDe] = useState({}) // { posição da letra na palavra: caixa onde está }
  const [mensagem, setMensagem] = useState(null) // { tipo, texto, vez }
  const caixas = useRef([])
  const palavra = useRef(null)
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // (o jaComecou evita gastar duas palavras em desenvolvimento)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    palavraDasSilabas(escalao, lista).then(setRonda)
  }, [escalao, lista])

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null
  const certa = Boolean(resposta?.certa) // o número está certo
  const aFormar = certa && formar
  const letrasDaPalavra = [...ronda.palavra]
  const todasPostas = (onde) => letrasDaPalavra.every((_, i) => onde[i] !== undefined)
  const todasCertas = (onde) => ronda.silabas.every((_, s) => caixaCerta(ronda.silabas, onde, s))
  const ganhou = certa && (!formar || todasCertas(caixaDe))

  const falar = (tipo, texto = 'Boa!') => setMensagem((m) => ({ tipo, texto, vez: (m?.vez ?? 0) + 1 }))

  function ganhar() {
    falar('fim')
    const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
    if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
  }

  function errar() {
    aoErrar?.()
    falar('erro', 'Quase! Tenta outra vez')
  }

  function escolher(n) {
    if (certa) return
    const acertou = n === ronda.silabas.length
    setResposta({ n, certa: acertou, vez: (resposta?.vez ?? 0) + 1 })
    if (!acertou) errar()
    else if (!formar) ganhar()
    else {
      tocarEfeito('certo')
      falar('boa', 'Boa! Agora forma as sílabas')
    }
  }

  /** Muda a letra `i` para a caixa `s` (undefined = volta para a palavra). */
  function mover(i, s) {
    if (ganhou || caixaDe[i] === s) return
    const novas = { ...caixaDe, [i]: s }
    setCaixaDe(novas)
    setMensagem(null)
    if (todasCertas(novas)) ganhar()
    // Só é erro quando acaba de pôr a última letra; a corrigir, mover não conta
    else if (todasPostas(novas) && !todasPostas(caixaDe)) errar()
    else tocarEfeito('cubinho')
  }

  /** Largou a letra: numa caixa, por cima da palavra, ou fora (volta para onde estava). */
  function largar(i, ponto) {
    const s = caixaNoPonto(ponto)
    if (s !== -1) mover(i, s)
    else if (estaNo(palavra.current, ponto)) mover(i, undefined)
  }

  /** Uma letra solta, na palavra ou numa caixa. (Com o teclado, Enter passa-a à caixa seguinte.) */
  const letraSolta = (i) => (
    <motion.button
      key={i}
      type="button"
      className={styles.letra}
      aria-label={`Letra ${letrasDaPalavra[i]}`}
      disabled={ganhou}
      drag={!ganhou}
      dragSnapToOrigin
      dragElastic={1}
      dragMomentum={false}
      whileDrag={{ scale: 1.2, zIndex: 5 }}
      onDragEnd={(evento, info) => largar(i, info.point)}
      onKeyDown={(e) => e.key === 'Enter' && mover(i, ((caixaDe[i] ?? -1) + 1) % ronda.silabas.length)}
    >
      {letrasDaPalavra[i]}
    </motion.button>
  )

  /** A caixa por baixo do ponto onde o dedo largou, ou -1. */
  const caixaNoPonto = (ponto) => caixas.current.findIndex((el) => estaNo(el, ponto))

  // A ajuda (3 s parada): o dedo vai da palavra às caixas, sem apontar nenhuma letra
  const gesto =
    aFormar && !ganhou
      ? { chave: `silabas-${Object.values(caixaDe).join('')}`, tipo: 'arrastar', de: () => palavra.current, para: () => caixas.current[0]?.parentElement }
      : null

  return (
    <>
      <DedoFantasma gesto={gesto} />

      <motion.div
        className={`${letras.balao} ${aFormar ? styles.balaoPorCima : ''}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      >
        <ImagemPalavra palavra={ronda.palavra} className={styles.imagem} />
        <div ref={palavra} className={`${styles.palavra} ${aFormar ? styles.emLetras : ''}`} aria-label={ronda.palavra} role="group">
          {aFormar &&
            letrasDaPalavra.map((_, i) => (caixaDe[i] === undefined ? letraSolta(i) : <span key={i} className={styles.semLetra} />))}
          {aFormar
            ? null
            : certa
              ? ronda.silabas.map((silaba, i) => (
                <motion.span
                  key={i}
                  className={styles.silaba}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: [0.6, 1.2, 1] }}
                  transition={{ delay: i * 0.25, duration: 0.35 }}
                >
                  {silaba}
                </motion.span>
              ))
            : ronda.palavra}
        </div>
      </motion.div>

      <BalaoMascote
        mensagem={mensagem}
        textos={mensagem ? { [mensagem.tipo]: mensagem.texto } : {}}
        className={`${letras.mensagem} ${styles.mensagem} ${aFormar ? styles.mensagemEmCima : ''}`}
      />

      {ganhou && <Festa semente={`silabas-${ronda.palavra}`} origem={{ x: 50, y: 40 }} />}

      {/* 2.º desafio: uma caixa vazia por sílaba */}
      {aFormar && (
        <div className={styles.caixas}>
          {ronda.silabas.map((silaba, s) => {
            const cheia = caixaCerta(ronda.silabas, caixaDe, s)
            const errada = !cheia && todasPostas(caixaDe)
            return (
              <motion.div
                key={s}
                ref={(el) => {
                  caixas.current[s] = el
                }}
                className={`${styles.caixa} ${cheia ? styles.cheia : ''} ${errada ? styles.errada : ''}`}
                role="group"
                aria-label={`Sílaba ${s + 1}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0, scale: cheia ? [1, 1.12, 1] : 1 }}
                transition={{ duration: 0.35, delay: cheia ? 0 : s * 0.08 }}
              >
                {/* Certa e ganha: a sílaba escrita (as letras iguais podem ter vindo trocadas) */}
                {ganhou ? silaba : letrasDaPalavra.map((_, i) => (caixaDe[i] === s ? letraSolta(i) : null))}
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Os números para escolher (a formar as sílabas, ficam à esquerda) */}
      <div className={`${letras.fila} ${aFormar ? styles.naEsquerda : styles.numeros}`} role="group" aria-label="Quantas sílabas?">
        {opcoes.map((n, i) => {
          const tocado = resposta?.n === n
          const errado = tocado && !certa
          return (
            <motion.button
              // A chave muda a cada erro, para o abanão repetir
              key={errado ? `${n}-${resposta.vez}` : n}
              type="button"
              layout={!errado}
              className={`${letras.letra} ${styles.bola} ${tocado && certa ? styles.certa : ''}`}
              style={{ '--cor': CORES[i] }}
              onClick={() => escolher(n)}
              aria-label={`${n} ${n === 1 ? 'sílaba' : 'sílabas'}`}
              animate={errado ? { x: [0, -10, 10, -7, 7, 0] } : { scale: tocado ? [1, 1.3, 1] : 1 }}
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.9 }}
            >
              {n}
            </motion.button>
          )
        })}
      </div>
    </>
  )
}

export default JogoSilabas
