import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import ConteudoDoPar from './ConteudoDoPar'
import { criarLigacoes, lembrarRonda, novaRonda, saoPar, textoDaConta } from './regras/ligar'
import styles from './JogoLigar.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2800

/**
 * As medidas (cqw do palco, que tem 100 × 56,25): a área das duas colunas,
 * a largura de cada coluna e a altura máxima de cada quadrado. Ver .area no CSS.
 */
const AREA = { largura: 62, altura: 44 }
const COLUNA = 21
const QUADRADO_MAXIMO = 12.5
/** Onde fica cada coluna (x da esquerda), dentro da área. */
const X_DA_COLUNA = { esquerda: 0, direita: AREA.largura - COLUNA }
/** As cores das linhas certas (uma por par). */
const CORES_DAS_LINHAS = ['#3fa34d', '#4a90e2', '#e86fb0', '#f08b3e', '#9b6ad6', '#2bb3a8']

/** O tamanho de cada quadrado e onde começa a coluna (para ficar ao meio da área). */
function medidas(pares) {
  const altura = Math.min(QUADRADO_MAXIMO, AREA.altura / pares)
  return { altura, topo: (AREA.altura - altura * pares) / 2 }
}

/** O ponto onde as linhas se prendem a um quadrado: o lado de dentro (virado para a outra coluna). */
function pontaDaLinha({ lado, indice }, { altura, topo }) {
  return {
    x: lado === 'esquerda' ? COLUNA : X_DA_COLUNA.direita,
    y: topo + (indice + 0.5) * altura,
  }
}

/** Onde está o dedo, em cqw da área (`elemento`). */
function pontoNaArea(elemento, evento) {
  const caixa = elemento.getBoundingClientRect()
  return {
    x: ((evento.clientX - caixa.left) / caixa.width) * AREA.largura,
    y: ((evento.clientY - caixa.top) / caixa.height) * AREA.altura,
  }
}

/**
 * Liga as colunas (dentro da Matemática, no nível 4 da Ilha do Sapo): duas
 * colunas de quadrados (Fácil 3, Médio 4, Difícil 6). Cada número tem o seu
 * par na outra coluna: a mesma quantidade em desenhos ou em cubinhos.
 * Alguns números vêm como uma conta (ex.: 3 + 2 =): o par é o resultado
 * em desenhos (5 árvores). A
 * criança arrasta o dedo de um quadrado até ao seu par, do outro lado: a
 * linha vai-se desenhando atrás do dedo. Certa, fica presa (com uma cor);
 * errada, fica vermelha e desaparece. Também dá para tocar num quadrado e
 * depois no do outro lado. Com todos ligados: festa!
 * Uma pergunta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos);
 * contas: 'nivel' (por omissão), 'nenhuma' (só quantidades) ou 'todas'
 */
function JogoLigar({ escalao, contas = 'nivel', aoAcertar, aoErrar, aoProxima }) {
  // A regra de ouro: outros números, outras contas e outros desenhos do que na ronda anterior
  const [ronda] = useState(() => novaRonda((antes) => criarLigacoes(escalao, Math.random, antes, { contas })))
  useEffect(() => lembrarRonda(ronda), [ronda])
  const [ligadas, setLigadas] = useState([]) // os pares já ligados, pela ordem
  const [arrasto, setArrasto] = useState(null) // { lado, indice, x, y }: a linha que segue o dedo
  const [escolhido, setEscolhido] = useState(null) // { lado, indice }: tocado (sem arrastar), à espera do par
  const [errada, setErrada] = useState(null) // { de, para, vez }: a linha errada, vermelha, que desaparece
  const [mensagem, setMensagem] = useState(null)
  const area = useRef(null)
  const temporizador = useRef(null)
  const temporizadorDoErro = useRef(null)

  useEffect(
    () => () => {
      clearTimeout(temporizador.current)
      clearTimeout(temporizadorDoErro.current)
    },
    [],
  )

  const { pares } = ronda
  const medida = medidas(pares)
  const acabou = ligadas.length === pares
  const coluna = (lado) => (lado === 'esquerda' ? ronda.esquerda : ronda.direita)
  const quadradoDe = ({ lado, indice }) => coluna(lado)[indice]
  const estaLigado = (sitio) => ligadas.includes(quadradoDe(sitio).par)
  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  /** O quadrado debaixo do ponto (com uma folga à volta, para os dedos pequenos), ou null. */
  function quadradoEm({ x, y }) {
    const folga = 3
    let lado = null
    if (x >= -folga && x <= COLUNA + folga) lado = 'esquerda'
    else if (x >= X_DA_COLUNA.direita - folga && x <= AREA.largura + folga) lado = 'direita'
    if (!lado) return null
    const indice = Math.floor((y - medida.topo) / medida.altura)
    return indice >= 0 && indice < pares ? { lado, indice } : null
  }

  /** Tentou ligar o quadrado `de` ao quadrado `para` (um de cada coluna). */
  function ligar(de, para) {
    setEscolhido(null)
    if (estaLigado(para)) return // esse já tem a sua linha: não conta
    if (saoPar(quadradoDe(de), quadradoDe(para))) {
      const agora = [...ligadas, quadradoDe(de).par]
      setLigadas(agora)
      if (agora.length === pares) {
        falar('fim')
        const ultima = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
        if (!ultima) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
      } else {
        tocarEfeito('certo')
      }
    } else {
      aoErrar?.()
      falar('erro')
      setErrada((e) => ({ de, para, vez: (e?.vez ?? 0) + 1 }))
      clearTimeout(temporizadorDoErro.current)
      temporizadorDoErro.current = setTimeout(() => setErrada(null), 700)
    }
  }

  function carregar(evento, sitio) {
    if (acabou || estaLigado(sitio)) return
    evento.preventDefault()
    // Já havia um escolhido do outro lado: toca-se no par
    if (escolhido && escolhido.lado !== sitio.lado) {
      ligar(escolhido, sitio)
      return
    }
    setEscolhido(null)
    setArrasto({ ...sitio, ...pontoNaArea(area.current, evento) })
  }

  /** Largou o dedo no ponto: ligou a um quadrado do outro lado, ou só tocou (fica escolhido). */
  function largar(ponto) {
    const a = arrasto
    setArrasto(null)
    if (!a) return
    const alvo = quadradoEm(ponto)
    const de = { lado: a.lado, indice: a.indice }
    if (alvo && alvo.lado !== a.lado) ligar(de, alvo)
    else if (alvo && alvo.indice === a.indice) setEscolhido(de)
  }

  // Enquanto o dedo arrasta: a linha segue-o; ao largar, vê onde ficou.
  // (aoLargar tem sempre a versão mais recente de largar, com o estado de agora)
  const aoLargar = useRef(largar)
  useEffect(() => {
    aoLargar.current = largar
  })
  const aArrastar = arrasto !== null
  useEffect(() => {
    if (!aArrastar) return undefined
    const mexer = (evento) => {
      const ponto = pontoNaArea(area.current, evento)
      setArrasto((a) => (a ? { ...a, ...ponto } : a))
    }
    const soltar = (evento) => aoLargar.current(pontoNaArea(area.current, evento))
    window.addEventListener('pointermove', mexer)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', soltar)
    return () => {
      window.removeEventListener('pointermove', mexer)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', soltar)
    }
  }, [aArrastar])

  /** As linhas certas: de cada par ligado, do quadrado da esquerda ao da direita. */
  const linhasCertas = ligadas.map((par, n) => ({
    par,
    cor: CORES_DAS_LINHAS[n % CORES_DAS_LINHAS.length],
    de: pontaDaLinha({ lado: 'esquerda', indice: ronda.esquerda.findIndex((q) => q.par === par) }, medida),
    para: pontaDaLinha({ lado: 'direita', indice: ronda.direita.findIndex((q) => q.par === par) }, medida),
  }))
  const corDoPar = (par) => linhasCertas.find((l) => l.par === par)?.cor

  const desenharColuna = (lado) =>
    coluna(lado).map((quadrado, indice) => {
      const sitio = { lado, indice }
      const ligado = ligadas.includes(quadrado.par)
      const ativo = (arrasto && arrasto.lado === lado && arrasto.indice === indice) || (escolhido && escolhido.lado === lado && escolhido.indice === indice)
      const enganado = errada && ((errada.de.lado === lado && errada.de.indice === indice) || (errada.para.lado === lado && errada.para.indice === indice))
      return (
        <motion.button
          key={`${lado}-${indice}-${enganado ? errada.vez : ''}`}
          type="button"
          className={`${styles.quadrado} ${ativo ? styles.ativo : ''} ${ligado ? styles.ligado : ''} ${enganado ? styles.enganado : ''}`}
          style={{
            left: `${X_DA_COLUNA[lado]}cqw`,
            top: `${medida.topo + indice * medida.altura}cqw`,
            height: `${medida.altura}cqw`,
            '--cor-do-par': corDoPar(quadrado.par),
          }}
          onPointerDown={(e) => carregar(e, sitio)}
          aria-label={
            quadrado.mostra === 'numero'
              ? `Número ${quadrado.numero}`
              : quadrado.mostra === 'conta'
                ? `Conta ${textoDaConta(quadrado.conta)}`
                : `${quadrado.numero} desenhos`
          }
          initial={enganado ? false : { opacity: 0, x: lado === 'esquerda' ? '-2cqw' : '2cqw' }}
          animate={enganado ? { x: [0, -6, 6, -3, 3, 0] } : { opacity: 1, x: 0 }}
          transition={enganado ? { duration: 0.4 } : { delay: 0.06 * indice }}
        >
          <ConteudoDoPar quadrado={quadrado} largura={COLUNA} altura={medida.altura} />
          {/* A bolinha onde a linha se prende */}
          <span className={`${styles.ponta} ${lado === 'esquerda' ? styles.pontaDireita : styles.pontaEsquerda}`} />
        </motion.button>
      )
    })

  const inicioDoArrasto = arrasto && pontaDaLinha(arrasto, medida)

  return (
    <>
      <motion.div
        ref={area}
        className={styles.area}
        style={{ width: `${AREA.largura}cqw`, height: `${AREA.altura}cqw` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="group"
        aria-label="Liga cada número à sua quantidade, na outra coluna"
      >
        {desenharColuna('esquerda')}
        {desenharColuna('direita')}

        {/* As linhas (por cima dos quadrados, mas não apanham os toques) */}
        <svg className={styles.linhas} viewBox={`0 0 ${AREA.largura} ${AREA.altura}`} aria-hidden="true">
          {linhasCertas.map(({ par, cor, de, para }) => (
            <motion.line
              key={par}
              x1={de.x}
              y1={de.y}
              x2={para.x}
              y2={para.y}
              stroke={cor}
              className={styles.linha}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25 }}
            />
          ))}
          {errada && (
            <motion.line
              key={`errada-${errada.vez}`}
              x1={pontaDaLinha(errada.de, medida).x}
              y1={pontaDaLinha(errada.de, medida).y}
              x2={pontaDaLinha(errada.para, medida).x}
              y2={pontaDaLinha(errada.para, medida).y}
              className={`${styles.linha} ${styles.linhaErrada}`}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            />
          )}
          {arrasto && (
            <>
              <line x1={inicioDoArrasto.x} y1={inicioDoArrasto.y} x2={arrasto.x} y2={arrasto.y} className={`${styles.linha} ${styles.linhaNoDedo}`} />
              <circle cx={arrasto.x} cy={arrasto.y} r="1.1" className={styles.pontaNoDedo} />
            </>
          )}
        </svg>
      </motion.div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{
          fim: 'Boa! Ligaste todos!',
          erro: 'Esses não dão o mesmo! Conta outra vez.',
        }}
        className={styles.mensagem}
      />

      {acabou && <Festa semente={`ligar-${ronda.esquerda.map((q) => q.numero).join('-')}`} origem={{ x: 40, y: 40 }} />}
    </>
  )
}

export default JogoLigar
