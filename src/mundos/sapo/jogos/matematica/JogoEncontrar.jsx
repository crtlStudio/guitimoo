import { motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import { imagemDaPalavra } from '../../../../comum/componentes/imagensDasPalavras'
import { imagemDaZona } from './imagensDosQuadros'
import { AREA, criarProcura, tamanhoDoPedaco } from './regras/encontrar'
import { MARGEM_DA_ORELHA, contornoDaPeca, ladosDaPeca } from './regras/puzzle'
import styles from './JogoEncontrar.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2800

/**
 * O que saiu nas procuras anteriores (enquanto a app está aberta, também no
 * "Jogar outra vez"): a regra de ouro, a seguinte é sempre de outra imagem,
 * com outros números para encontrar, e noutros sítios.
 */
let antes = { imagens: [], zona: null, sitios: [], numeros: [] }

/**
 * Um pedaço da imagem, recortado como uma peça de puzzle (com orelhas e
 * buracos), em SVG: só a parte desenhada apanha os toques, por isso os
 * números que espreitam entre as orelhas também se conseguem tocar.
 */
function Pedaco({ procura, indice, idDaMascara, aAbanar, vez, aoTocar }) {
  const { zona, colunas, corte, pedacos } = procura
  const { largura, altura } = tamanhoDoPedaco(procura)
  const coluna = indice % colunas
  const linha = Math.floor(indice / colunas)
  const x = coluna * (largura + corte)
  const y = linha * (altura + corte)
  const margem = MARGEM_DA_ORELHA * Math.min(largura, altura) // onde cabem as orelhas
  const caixaL = largura + 2 * margem
  const caixaA = altura + 2 * margem
  const contorno = contornoDaPeca(largura, altura, ladosDaPeca(procura, { coluna, linha }), margem)
  // A imagem inteira, do tamanho certo para a zona encher a área (os cortes "comem" a imagem)
  const imagemLargura = (AREA.largura * 100) / zona.largura
  const imagemAltura = (imagemLargura * 9) / 16
  const desvio = pedacos[indice]

  return (
    <motion.svg
      key={aAbanar ? `abana-${vez}` : 'parado'}
      className={styles.pedaco}
      style={{
        left: `${x - margem + desvio.x}cqw`,
        top: `${y - margem + desvio.y}cqw`,
        width: `${caixaL}cqw`,
        height: `${caixaA}cqw`,
        rotate: `${desvio.rodar}deg`,
      }}
      viewBox={`0 0 ${caixaL} ${caixaA}`}
      aria-hidden="true"
      initial={aAbanar ? false : { opacity: 0, scale: 0.85 }}
      animate={aAbanar ? { x: [0, -7, 7, -4, 4, 0] } : { opacity: 1, scale: 1 }}
      transition={aAbanar ? { duration: 0.4 } : { delay: 0.04 * indice }}
    >
      <defs>
        <clipPath id={idDaMascara}>
          <path d={contorno} />
        </clipPath>
      </defs>
      <image
        className={styles.imagemDoPedaco}
        href={imagemDaZona(zona)}
        x={-((zona.x / 100) * imagemLargura + x - margem)}
        y={-((zona.y / 100) * imagemAltura + y - margem)}
        width={imagemLargura}
        height={imagemAltura}
        preserveAspectRatio="none"
        clipPath={`url(#${idDaMascara})`}
        onClick={aoTocar}
      />
      {/* O contorno claro da peça */}
      <path d={contorno} className={styles.contorno} />
    </motion.svg>
  )
}

/**
 * Encontra os números (dentro da Matemática, no nível 3 da Ilha do Sapo):
 * uma imagem (a ilha, o charco, o sapo a saltar...) cortada em peças de
 * puzzle, espalhadas pelo ecrã com cortes largos entre elas. Por TRÁS das
 * peças há números escondidos, de várias cores: só espreitam pelos cortes
 * (Fácil: 1 número em 6 peças; Médio: 2 em 12; Difícil: 3 em 15, mais
 * tapados). Para confundir, há ícones (frutas, animais, brinquedos...) e
 * números FALSOS (que não estão na lista): uns também escondidos nos cortes,
 * outros soltos pelo quadro, por cima das peças.
 * À direita, os números a encontrar. A criança toca no NÚMERO: encontrado,
 * salta para a frente, acende e fica marcado à direita. Tocar numa peça, num
 * ícone ou num número falso não serve: abana. Com todos encontrados: festa!
 * Uma pergunta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos)
 */
function JogoEncontrar({ escalao, aoAcertar, aoErrar, aoProxima }) {
  const [procura] = useState(() => criarProcura(escalao, Math.random, antes))
  // Lembra o que APARECEU (num efeito, e não ao criar: em desenvolvimento o
  // React cria o estado duas vezes, mas só um aparece)
  useEffect(() => {
    if (antes.zona === procura.zona.nome) return // já lembrado (o efeito corre 2 vezes em desenvolvimento)
    antes = {
      imagens: [...antes.imagens, procura.zona.imagem].slice(-5),
      zona: procura.zona.nome,
      sitios: procura.escondidos.map((e) => e.sitio),
      numeros: procura.escondidos.map((e) => e.numero),
    }
  }, [procura])
  const [achados, setAchados] = useState([]) // os números já encontrados
  const [abana, setAbana] = useState(null) // { coisa: 'p3' | 'e2', vez }: o que foi tocado por engano
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const temporizador = useRef(null)
  const id = useId().replace(/:/g, '') // para os ids dos recortes das peças (únicos na página)

  // Ao sair, cancela a passagem para a pergunta seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const { colunas, linhas, escondidos, enganos, visivel } = procura
  const acabou = achados.length === escondidos.length
  const umSo = escondidos.length === 1
  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  /** Tocou num número escondido. */
  function encontrar(numero) {
    if (acabou || achados.includes(numero)) return
    const agora = [...achados, numero]
    setAchados(agora)
    if (agora.length === escondidos.length) {
      falar('fim')
      const ultima = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
      if (!ultima) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
    }
  }

  /** Tocou numa peça ou num ícone: aí não há número. */
  function enganou(coisa) {
    if (acabou) return
    aoErrar?.()
    setAbana((a) => ({ coisa, vez: (a?.vez ?? 0) + 1 }))
    falar('erro')
  }

  /**
   * Uma coisa para confundir (escondida nos cortes, ou solta por cima das
   * peças): um número FALSO (igual aos certos, mas não está na lista) ou um ícone.
   */
  const engano = ({ icone, numero, cor, x, y, rodar, tamanho, escondido }, i) => {
    const aAbanar = abana?.coisa === `e${i}`
    if (numero !== undefined) {
      return (
        <motion.button
          key={aAbanar ? `e${i}-${abana.vez}` : `e${i}`}
          type="button"
          className={`${styles.numero} ${escondido ? '' : styles.numeroSolto}`}
          style={{ left: `${x}cqw`, top: `${y}cqw`, fontSize: `${tamanho}cqw`, color: cor, rotate: `${rodar}deg`, '--visivel': visivel }}
          onClick={() => enganou(`e${i}`)}
          aria-label={`${numero}`}
          animate={aAbanar ? { x: [0, -6, 6, -3, 3, 0] } : undefined}
          transition={{ duration: 0.4 }}
        >
          {numero}
        </motion.button>
      )
    }
    return (
      <motion.img
        key={aAbanar ? `e${i}-${abana.vez}` : `e${i}`}
        className={`${styles.engano} ${escondido ? styles.enganoEscondido : styles.enganoSolto}`}
        src={imagemDaPalavra(icone)}
        alt=""
        draggable="false"
        style={{ left: `${x}cqw`, top: `${y}cqw`, width: `${tamanho}cqw`, rotate: `${rodar}deg` }}
        onClick={() => enganou(`e${i}`)}
        initial={aAbanar ? false : { opacity: 0 }}
        animate={aAbanar ? { x: [0, -6, 6, -3, 3, 0] } : { opacity: 1 }}
        transition={aAbanar ? { duration: 0.4 } : { delay: 0.6 }}
      />
    )
  }

  return (
    <>
      {/* A área: por trás, os números e alguns ícones; por cima, as peças e os ícones soltos */}
      <motion.div
        className={styles.area}
        style={{ width: `${AREA.largura}cqw`, height: `${AREA.altura}cqw` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="group"
        aria-label={umSo ? 'Toca no número escondido nos cortes' : 'Toca nos números escondidos nos cortes'}
      >
        {/* Os números escondidos (por trás das peças: só espreitam pelos cortes) */}
        {escondidos.map(({ numero, cor, x, y, rodar, tamanho }) => {
          const achado = achados.includes(numero)
          return (
            <motion.button
              key={numero}
              type="button"
              className={`${styles.numero} ${achado ? styles.achado : ''}`}
              style={{ left: `${x}cqw`, top: `${y}cqw`, fontSize: `${tamanho}cqw`, color: cor, '--visivel': visivel }}
              onClick={() => encontrar(numero)}
              aria-label={achado ? `${numero}, encontrado` : `Número escondido`}
              initial={{ rotate: rodar }}
              animate={achado ? { rotate: 0, scale: [1, 1.5, 1.25] } : { rotate: rodar }}
              transition={{ duration: 0.5 }}
            >
              {numero}
            </motion.button>
          )
        })}

        {/* Os ícones escondidos nos cortes, como os números (para confundir) */}
        {enganos.map((e, i) => (e.escondido ? engano(e, i) : null))}

        {/* As peças da imagem, espalhadas (tocar nelas não serve) */}
        {Array.from({ length: colunas * linhas }, (_, indice) => (
          <Pedaco
            key={indice}
            procura={procura}
            indice={indice}
            idDaMascara={`${id}-peca-${indice}`}
            aAbanar={abana?.coisa === `p${indice}`}
            vez={abana?.vez}
            aoTocar={() => enganou(`p${indice}`)}
          />
        ))}

        {/* Os ícones soltos, por cima das peças (para confundir) */}
        {enganos.map((e, i) => (e.escondido ? null : engano(e, i)))}
      </motion.div>

      {/* À direita: os números a encontrar (cada um fica marcado quando é encontrado) */}
      <motion.div
        className={styles.lista}
        initial={{ opacity: 0, x: '2cqw' }}
        animate={{ opacity: 1, x: '0cqw' }}
        transition={{ delay: 0.3 }}
        aria-live="polite"
      >
        <span className={styles.listaTitulo}>{umSo ? 'Encontra o número' : 'Encontra os números'}</span>
        <span className={styles.listaNumeros}>
          {escondidos.map(({ numero }) => {
            const achado = achados.includes(numero)
            return (
              <motion.span
                key={numero}
                className={`${styles.ficha} ${achado ? styles.fichaAchada : ''}`}
                animate={achado ? { scale: [1, 1.3, 1] } : undefined}
                aria-label={achado ? `${numero}, encontrado` : `${numero}`}
              >
                {numero}
                {achado && <span className={styles.visto}>✓</span>}
              </motion.span>
            )
          })}
        </span>
        <span className={styles.dica}>Estão escondidos atrás das peças!</span>
      </motion.div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{
          fim: umSo ? 'Boa! Encontraste o número!' : 'Boa! Encontraste todos!',
          erro: umSo ? 'Esse não! Procura o número da lista.' : 'Esse não! Procura os números da lista.',
        }}
        className={styles.mensagem}
      />

      {acabou && <Festa semente={`encontrar-${procura.zona.nome}-${achados.join('')}`} origem={{ x: 38, y: 40 }} />}
    </>
  )
}

export default JogoEncontrar
