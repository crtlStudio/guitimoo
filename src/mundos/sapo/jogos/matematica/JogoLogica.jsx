import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import { imagemDaPalavra } from '../../../../comum/componentes/imagensDasPalavras'
import { criarMemoria } from '../../../../comum/sorteio/semRepetir'
import { criarPergunta, criarSequencia } from './regras/logica'
import { entreOsDoMeio } from './ajuda'
import { DesenhoCubinho } from './Cubinho'
import styles from './JogoLogica.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2600

/**
 * A última pergunta de cada jogo (a seguinte é sempre outra, também no
 * "Jogar outra vez"): nas Sequências, outro tema ou outro padrão; na
 * Lógica, outro padrão ou outras cores.
 */
const memoriaDasSequencias = criarMemoria()
const memoriaDaLogica = criarMemoria()

/**
 * Uma peça da fila ou das opções: um cubinho da cor `item` ou, nas
 * Sequências com um tema (brinquedos, frutas...), o desenho `item`.
 */
function Peca({ item, tema }) {
  if (tema && tema !== 'cubos') {
    return <img className={`${styles.cubo} ${styles.icone}`} src={imagemDaPalavra(item)} alt="" draggable="false" />
  }
  return <DesenhoCubinho cor={item} className={styles.cubo} />
}

/** Diz se o ponto (onde o dedo largou) está por cima do elemento. */
function estaPorCima(ponto, elemento) {
  const caixa = elemento?.getBoundingClientRect()
  if (!caixa) return false
  const x = ponto.x - window.scrollX
  const y = ponto.y - window.scrollY
  return x >= caixa.left && x <= caixa.right && y >= caixa.top && y <= caixa.bottom
}

/**
 * Jogo da Lógica (dentro da Matemática, sem balança): uma fila de cubinhos
 * com um padrão de cores e um "?". A criança arrasta para o "?" o cubinho
 * que falta (ou toca nele). Uma pergunta só: no fim chama aoProxima().
 *
 * Props:
 * - escalao: '3-4', '5-6' ou '7-8' (as regras de cada um estão em logica.js)
 * - aoAcertar(), aoErrar(): avisam a página (sons e estrelas)
 * - aoProxima(): passar à pergunta seguinte (a página sorteia o jogo)
 */
function JogoLogica({ escalao, sequencias = false, soDesenhos = false, aoAcertar, aoErrar, aoProxima }) {
  const [pergunta] = useState(() =>
    sequencias
      ? memoriaDasSequencias.sortear(() => criarSequencia(escalao, Math.random, soDesenhos), (p) => p.tema)
      : memoriaDaLogica.sortear(() => criarPergunta(escalao), (p) => `${p.padrao}-${p.fila.join()}`),
  )
  const [erradas, setErradas] = useState([]) // cores já tentadas que não servem em nenhum "?"
  const [cheios, setCheios] = useState([]) // os "?" já preenchidos (posições na fila)
  const [mensagem, setMensagem] = useState(null) // { tipo: 'erro' | 'fim', vez }
  const [abana, setAbana] = useState(null) // { cor, vez }: a opção errada que abana

  // O que vai em cada "?" (no Difícil das Sequências há 2): { posição: cor }
  const respostaDe = Object.fromEntries(pergunta.buracos.map((b, i) => [b, pergunta.respostas[i]]))
  const vazios = pergunta.buracos.filter((b) => !cheios.includes(b))
  const certa = vazios.length === 0 // todos preenchidos

  const buracos = useRef({}) // os elementos dos "?", pela posição
  const temporizador = useRef(null)

  // Ao sair, cancela a passagem para a pergunta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  /**
   * A criança pôs um cubinho (ou desenho) num "?" (`sitio`, ao arrastar) ou
   * tocou nele (sem sitio: vai para o primeiro "?" onde serve).
   */
  function tentar(cor, sitio = null) {
    if (certa || erradas.includes(cor)) return
    const vez = (m) => (m?.vez ?? 0) + 1
    const alvo = sitio !== null ? (respostaDe[sitio] === cor ? sitio : null) : vazios.find((b) => respostaDe[b] === cor)
    if (alvo !== null && alvo !== undefined) {
      const agora = [...cheios, alvo]
      setCheios(agora)
      if (agora.length === pergunta.buracos.length) {
        setMensagem((m) => ({ tipo: 'fim', vez: vez(m) }))
        const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
        if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
      }
    } else {
      aoErrar?.()
      // Só fica cinzenta se não servir em nenhum "?" que falta (pode servir noutro)
      if (!vazios.some((b) => respostaDe[b] === cor)) setErradas((e) => [...e, cor])
      setAbana((a) => ({ cor, vez: vez(a) }))
      setMensagem((m) => ({ tipo: 'erro', vez: vez(m) }))
    }
  }

  /** Largou o cubinho: só conta se for por cima de um "?" vazio (senão volta, sem erro). */
  function largar(cor, ponto) {
    const sitio = vazios.find((b) => estaPorCima(ponto, buracos.current[b]))
    if (sitio !== undefined) tentar(cor, sitio)
  }

  // A ajuda (3 s parada): o dedo vai da fila de baixo até ao primeiro "?". Mostra o
  // gesto, não qual é o certo: parte do ESPAÇO entre dois cubinhos do meio
  // (nunca de cima de um cubinho, que pareceria uma dica).
  const gesto = certa
    ? null
    : {
        chave: `logica-${vazios[0]}`,
        tipo: 'arrastar',
        de: () => entreOsDoMeio('[data-opcoes-logica]'),
        para: () => buracos.current[vazios[0]],
      }

  // Com menos cubinhos, ficam maiores; nas filas compridas (Sequências), mais pequenos
  const tamanho = pergunta.fila.length <= 6 ? styles.grandes : pergunta.fila.length > 8 ? styles.compridas : ''

  return (
    <>
      <DedoFantasma gesto={gesto} />

      {/* A fila com o padrão, numa prateleira */}
      <div className={`${styles.fila} ${tamanho}`} aria-label={vazios.length > 1 ? 'Que cubinhos faltam?' : 'Que cubinho falta?'}>
        {pergunta.fila.map((cor, i) =>
          cor ? (
            <motion.span
              key={i}
              className={styles.lugar}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Peca item={cor} tema={pergunta.tema} />
            </motion.span>
          ) : (
            <span
              key={i}
              ref={(elemento) => {
                buracos.current[i] = elemento
              }}
              className={`${styles.lugar} ${styles.buraco} ${cheios.includes(i) ? styles.buracoCheio : ''}`}
            >
              {cheios.includes(i) ? (
                <motion.span initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.25, 1] }} transition={{ duration: 0.45 }}>
                  <Peca item={respostaDe[i]} tema={pergunta.tema} />
                </motion.span>
              ) : (
                <motion.span
                  className={styles.interrogacao}
                  aria-hidden="true"
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  ?
                </motion.span>
              )}
            </span>
          ),
        )}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!' }} className={styles.mensagem} />

      {certa && <Festa semente={`logica-${pergunta.padrao}-${pergunta.resposta}`} origem={{ x: 50, y: 35 }} />}

      {/* Os cubinhos para escolher: arrastar até ao "?" (ou tocar) */}
      <div className={styles.opcoes} data-opcoes-logica role="group" aria-label="Escolhe o cubinho">
        {pergunta.opcoes.map((cor) => {
          const errada = erradas.includes(cor)
          // Já foi para os "?" todos onde servia (e não falta em mais nenhum)
          const usada = pergunta.respostas.includes(cor) && !vazios.some((b) => respostaDe[b] === cor)
          if (usada) return <span key={cor} className={styles.opcaoVazia} />
          return (
            <motion.button
              key={abana?.cor === cor ? `${cor}-${abana.vez}` : cor}
              type="button"
              className={`${styles.opcao} ${errada ? styles.opcaoErrada : ''}`}
              aria-label={pergunta.tema && pergunta.tema !== 'cubos' ? cor : `Cubinho ${cor}`}
              disabled={errada || certa}
              drag={!errada && !certa}
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ scale: 1.15, zIndex: 5 }}
              onDragEnd={(evento, info) => largar(cor, info.point)}
              onTap={() => tentar(cor)}
              initial={abana?.cor === cor ? false : { opacity: 0, y: 20 }}
              animate={abana?.cor === cor ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: 0 }}
              transition={abana?.cor === cor ? { duration: 0.45 } : { delay: 0.5 }}
            >
              <Peca item={cor} tema={pergunta.tema} />
            </motion.button>
          )
        })}
      </div>
    </>
  )
}

export default JogoLogica
