import { animate, motion, useMotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'
import { entreOsDoMeio } from '../../../../comum/componentes/entreOsDoMeio'
import PecaLetra from './PecaLetra'
import { NIVEIS_DAS_FALHAS, criarRondaFalhas } from './regras/falhas'
import { palavraNova } from './regras/ultimasPalavras'
import styles from './JogoFalhas.module.css'

/** Tempo a festejar antes da ronda seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/** As cores das peças soltas: o fundo, a borda e a grossura (em baixo). */
const CORES = [
  { '--fundo': '#ffe1de', '--borda': '#e8584e', '--base': '#a8322a' }, // vermelho
  { '--fundo': '#fff0c2', '--borda': '#f2b01e', '--base': '#b57a08' }, // amarelo
  { '--fundo': '#dcedff', '--borda': '#3f8fe0', '--base': '#225f9e' }, // azul
  { '--fundo': '#ffe3c7', '--borda': '#f0832b', '--base': '#ad5510' }, // laranja
  { '--fundo': '#e2f4cf', '--borda': '#6fb03a', '--base': '#437a1b' }, // verde
  { '--fundo': '#eadfff', '--borda': '#9564d8', '--base': '#613a9c' }, // roxo
]

/** O lugar vazio em que a peça foi largada (o centro dela perto do centro dele), ou undefined. */
function lugarPerto(peca, vazios, lugares) {
  const a = peca.getBoundingClientRect()
  const distancia = (i) => {
    const b = lugares[i].getBoundingClientRect()
    return Math.hypot((a.left + a.right - b.left - b.right) / 2, (a.top + a.bottom - b.top - b.bottom) / 2) / b.width
  }
  const perto = [...vazios].sort((i, j) => distancia(i) - distancia(j))[0]
  return perto !== undefined && distancia(perto) < 0.65 ? perto : undefined
}

/**
 * Uma peça solta: arrasta-se e fica onde for largada, por cima das outras. Se
 * `largar` devolver false (não serve naquele lugar), volta para onde estava.
 */
function PecaSolta({ peca, lado, limites, proximoZ, parada, largar, tentar }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const zIndex = useMotionValue(0)
  const antes = useRef([0, 0])
  const elemento = useRef(null)

  return (
    <motion.div
      ref={elemento}
      className={styles.peca}
      style={{ left: `${peca.x - lado / 2}cqw`, top: `${peca.y - lado / 2}cqw`, width: `${lado}cqw`, x, y, zIndex, ...CORES[peca.cor] }}
      role="button"
      tabIndex={0}
      aria-label={`Letra ${peca.letra}`}
      drag={!parada}
      dragConstraints={limites}
      dragElastic={0}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.3, rotate: peca.inclinacao }}
      animate={{ opacity: 1, scale: 1, rotate: peca.inclinacao }}
      whileDrag={{ scale: 1.1, rotate: 0 }}
      onPointerDown={() => {
        antes.current = [x.get(), y.get()]
        zIndex.set(proximoZ())
      }}
      onDragEnd={() => {
        if (largar(elemento.current) !== false) return
        animate(x, antes.current[0])
        animate(y, antes.current[1])
      }}
      onKeyDown={(e) => e.key === 'Enter' && tentar()}
    >
      <PecaLetra letra={peca.letra} />
    </motion.div>
  )
}

/**
 * "Completa a palavra": em cima, a imagem e a palavra, que é um puzzle com peças
 * em falta; por baixo, um monte de peças umas em cima das outras. A criança
 * afasta-as até achar as que faltam e arrasta-as para o seu lugar.
 * As regras de cada nível estão em regras/falhas.js.
 * Uma ronda só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima()
 */
function JogoFalhas({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const [ronda, setRonda] = useState(null) // ver criarRondaFalhas (null enquanto carrega)
  const [postas, setPostas] = useState({}) // { lugar na palavra: id da peça }
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }

  const lugares = useRef({}) // os lugares vazios (elementos), para saber onde largou
  const monte = useRef(null) // as peças não saem daqui
  const z = useRef(0) // a última peça em que se pegou fica por cima das outras
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // Tira a palavra do saco (o jaComecou evita gastar duas em desenvolvimento)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    const { lista } = NIVEIS_DAS_FALHAS[escalao] ?? NIVEIS_DAS_FALHAS['5-6']
    palavraNova(`falhas-${escalao}`, lista.map((p) => p.palavra)).then((palavra) => {
      setRonda(criarRondaFalhas(lista.find((p) => p.palavra === palavra), escalao))
    })
  }, [escalao])

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!ronda) return null

  const vazios = ronda.falhas.filter((i) => postas[i] === undefined)
  const certa = vazios.length === 0
  const usadas = Object.values(postas)

  /** Põe a peça no lugar; devolve false se não serve lá. */
  function porNoLugar(peca, lugar) {
    if (certa || usadas.includes(peca.id)) return
    if (ronda.palavra[lugar] !== peca.letra) {
      aoErrar?.()
      setMensagem((m) => ({ tipo: 'erro', vez: (m?.vez ?? 0) + 1 }))
      return false
    }
    setPostas({ ...postas, [lugar]: peca.id })
    setMensagem(null)
    if (vazios.length > 1) {
      tocarEfeito('cubinho')
      return
    }
    // Era a última: a palavra está completa
    setMensagem((m) => ({ tipo: 'fim', vez: (m?.vez ?? 0) + 1 }))
    const acabou = aoAcertar?.() // true = era a última ronda: vem aí o ecrã de fim
    if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
  }

  /** Largou a peça: fora dos lugares fica onde está (só a afastou, não é erro). */
  function largar(peca, elemento) {
    const lugar = lugarPerto(elemento, vazios, lugares.current)
    if (lugar !== undefined) return porNoLugar(peca, lugar)
  }

  // A ajuda (3 s parada): o dedo mostra o gesto, sem apontar nenhuma letra
  const gesto = certa
    ? null
    : {
        chave: `falhas-${vazios[0]}`,
        tipo: 'arrastar',
        de: () => entreOsDoMeio('[data-letras]'),
        para: () => lugares.current[vazios[0]],
      }

  return (
    <>
      <DedoFantasma gesto={gesto} />

      {/* A imagem e a palavra com as letras em falta */}
      <motion.div
        className={styles.cartao}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      >
        {/* A moldura: 4 canas de bambu, atadas com corda nos cantos */}
        {['cima', 'baixo', 'esquerda', 'direita'].map((lado) => (
          <span key={lado} className={`${styles.cana} ${styles[lado]}`} aria-hidden="true" />
        ))}
        {[0, 1, 2, 3].map((n) => (
          <span key={n} className={styles.corda} aria-hidden="true" />
        ))}

        <ImagemPalavra palavra={ronda.palavra} emoji={ronda.emoji} className={styles.imagem} />
        <div className={styles.palavra}>
          {[...ronda.palavra].map((letra, i) => {
            const falta = ronda.falhas.includes(i)
            const cheio = !falta || postas[i] !== undefined
            return (
              <motion.span
                key={i}
                ref={(el) => {
                  lugares.current[i] = el
                }}
                className={`${styles.lugar} ${!cheio ? styles.falta : ''} ${falta && cheio ? styles.encontrada : ''}`}
                style={{ width: `${ronda.lado}cqw` }}
                animate={{ scale: falta && cheio ? [1, 1.15, 1] : 1, y: certa ? [0, -6, 0] : 0 }}
                transition={{ duration: 0.4, delay: certa ? i * 0.06 : 0 }}
                role="img"
                aria-label={cheio ? letra : 'Peça em falta'}
              >
                <PecaLetra letra={cheio ? letra : ''} tracejada={!cheio} />
              </motion.span>
            )
          })}
        </div>
      </motion.div>

      {/* O monte das peças soltas (de baixo para cima) */}
      <div ref={monte} className={styles.monte} data-letras role="group" aria-label="Peças soltas">
        {ronda.pecas
          .filter((p) => !usadas.includes(p.id))
          .map((p) => (
            <PecaSolta
              key={p.id}
              peca={p}
              lado={ronda.lado}
              limites={monte}
              proximoZ={() => ++z.current}
              parada={certa}
              largar={(elemento) => largar(p, elemento)}
              tentar={() => porNoLugar(p, vazios.find((i) => ronda.palavra[i] === p.letra))}
            />
          ))}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!' }} className={styles.mensagem} />

      {certa && <Festa semente={`falhas-${ronda.palavra}`} origem={{ x: 50, y: 40 }} />}
    </>
  )
}

export default JogoFalhas
