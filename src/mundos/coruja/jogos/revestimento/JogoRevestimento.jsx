import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import { baralhar } from '../../../../comum/sorteio/baralho'
import { NOMES, TELHADOS, criarRonda } from './regras/revestimento'
import styles from './JogoRevestimento.module.css'

const ESPERA_ENTRE_RONDAS = 1800 // milissegundos até ao tabuleiro seguinte

// As imagens dos animais, pelo id (as do Puzzle e as que só este jogo usa)
const IMAGENS = Object.fromEntries(
  Object.entries(
    import.meta.glob(['../../imagens/puzzle/*.webp', '../../imagens/animais/*.webp'], { eager: true, import: 'default' }),
  ).map(([caminho, url]) => [caminho.split('/').at(-1).replace('.webp', ''), url]),
)

/** A imagem de um animal, pelo id. */
export const imagemDoAnimal = (id) => IMAGENS[id]

/** As cores dos cartões (como papéis num quadro de cortiça), uma por cartão. */
export const CORES = ['#bfe8c4', '#f7c6d9', '#c6dcf7', '#fbeaa5']

// As imagens das casinhas, pelo nome: casinha_<janelas>_<cor do telhado>
const IMAGENS_DAS_CASINHAS = Object.fromEntries(
  Object.entries(import.meta.glob('../../imagens/casinha_*.webp', { eager: true, import: 'default' })).map(
    ([caminho, url]) => [caminho.split('/').at(-1).replace('.webp', ''), url],
  ),
)

/**
 * As casinhas de árvore (uma por grupo), pelo número de janelas. Medidas em %
 * da imagem (iguais em todas as cores): o centro da tabuleta e cada janela.
 */
const CASINHAS = {
  2: {
    placa: { x: 49.9, y: 38.4 },
    exemplo: { x: 38.9, y: 51, l: 20, a: 37 }, // entre as 2 janelas (quase toda a largura entre elas)
    janelas: [
      { x: 19.25, y: 54.1, l: 18.5, a: 32.4 },
      { x: 59.9, y: 53.6, l: 18.6, a: 32.9 },
    ],
  },
  3: {
    placa: { x: 49.9, y: 38.6 },
    janelas: [
      { x: 17, y: 54.4, l: 15.9, a: 32.2 },
      { x: 40.1, y: 54.1, l: 17.75, a: 32.5 },
      { x: 65, y: 53.9, l: 16, a: 32.7 },
    ],
  },
}

/** A largura de cada casinha (cqw), pelo número de grupos: tudo tem de caber no ecrã. */
const LARGURA = { 2: 38, 3: 30 }

/**
 * Uma casinha de árvore: o nome na tabuleta e os animais já postos nas
 * janelas (sem cartão). `largura` em cqw; `telhado` = a cor (uma de TELHADOS). A altura é a da imagem. `exemplo` (só nas
 * de 2 janelas): outro animal do grupo, entre as janelas, para comparar.
 */
export function Casinha({ nome, janelas, largura, telhado = 'roxo', animais, exemplo = null }) {
  const casinha = CASINHAS[janelas]
  return (
    <span className={styles.casinha} style={{ width: `${largura}cqw` }}>
      <img className={styles.imagemDaCasinha} src={IMAGENS_DAS_CASINHAS[`casinha_${janelas}_${telhado}`]} alt="" draggable="false" />
      <span
        className={styles.nome}
        style={{ left: `${casinha.placa.x}%`, top: `${casinha.placa.y}%`, fontSize: `${largura * 0.05}cqw` }}
      >
        {nome}
      </span>
      {exemplo && casinha.exemplo && (
        <img
          className={styles.exemplo}
          src={imagemDoAnimal(exemplo)}
          alt=""
          draggable="false"
          style={{
            left: `${casinha.exemplo.x}%`,
            top: `${casinha.exemplo.y}%`,
            width: `${casinha.exemplo.l}%`,
            height: `${casinha.exemplo.a}%`,
          }}
        />
      )}
      {casinha.janelas.map((janela, i) => (
        <span
          key={i}
          className={styles.janela}
          style={{ left: `${janela.x}%`, top: `${janela.y}%`, width: `${janela.l}%`, height: `${janela.a}%` }}
        >
          {animais[i] && (
            // Na janela já não precisa do cartão: só o animal
            <motion.img
              className={styles.animalNaJanela}
              src={imagemDoAnimal(animais[i])}
              alt=""
              draggable="false"
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
            />
          )}
        </span>
      ))}
    </span>
  )
}

// Os animais que já saíram e quantos tabuleiros já houve (ficam entre jogos:
// os animais não se repetem logo e, no Difícil, os grupos vão trocando)
let recentes = []
let vez = 0

/** Diz se o ponto (onde o dedo largou) está por cima da caixa do elemento. */
function estaPorCima(ponto, elemento) {
  const caixa = elemento?.getBoundingClientRect()
  if (!caixa) return false
  const x = ponto.x - window.scrollX
  const y = ponto.y - window.scrollY
  return x >= caixa.left && x <= caixa.right && y >= caixa.top && y <= caixa.bottom
}

/** Um cartão com a imagem do animal (a cor vem da sua posição). */
export function Cartao({ id, cor }) {
  return (
    <span className={styles.cartao} style={{ background: cor }}>
      <img src={imagemDoAnimal(id)} alt="" draggable="false" />
    </span>
  )
}

/**
 * Qual é a minha família?: em cima, os cartões dos animais; em baixo, os grupos (Pelo,
 * Penas, Escamas, Pele nua; 3 no máximo de cada vez). A criança arrasta cada cartão para o grupo certo
 * (ou toca no cartão e depois no grupo). O tabuleiro inteiro conta como uma
 * pergunta: as 5 estrelas só vêm se não errar nenhum cartão.
 * Props: escalao, aoAcertar() e aoErrar() (avisam a página: sons e estrelas).
 */
function JogoRevestimento({ escalao, aoAcertar, aoErrar }) {
  const [ronda, setRonda] = useState(null) // { grupos, animais, telhados }
  const [numero, setNumero] = useState(0) // conta os tabuleiros
  const [postos, setPostos] = useState([]) // os ids dos animais já no seu grupo, pela ordem
  const [selecionado, setSelecionado] = useState(null) // o animal tocado
  const [erro, setErro] = useState(null) // { grupo, vez }: o grupo que abana
  const [mensagem, setMensagem] = useState(null)
  const grupos = useRef({}) // os elementos dos grupos, para saber onde se largou
  const temporizador = useRef(null)

  function novaRonda() {
    const nova = criarRonda(escalao, recentes, Math.random, vez)
    recentes = nova.recentes
    vez += 1
    setRonda({ ...nova, telhados: baralhar(TELHADOS) })
    setPostos([])
    setSelecionado(null)
    setErro(null)
    setMensagem(null)
    setNumero((n) => n + 1)
  }

  // O primeiro tabuleiro, ao abrir (só uma vez, mesmo que o efeito corra duas)
  const jaComecou = useRef(false)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    novaRonda()
  }, [])

  // Ao sair do jogo, cancela a passagem automática para o tabuleiro seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  /** A criança pôs o animal num grupo (a arrastar ou a tocar). */
  function tentar(id, grupo) {
    const animal = ronda.animais.find((a) => a.id === id)
    if (!animal || postos.includes(id)) return
    if (animal.grupo !== grupo) {
      aoErrar?.()
      setErro((anterior) => ({ grupo, vez: (anterior?.vez ?? 0) + 1 }))
      setMensagem((anterior) => ({ tipo: 'erro', vez: (anterior?.vez ?? 0) + 1 }))
      setSelecionado(null)
      return
    }
    const novos = [...postos, id]
    const feito = novos.length === ronda.animais.length
    // Só o tabuleiro todo conta para o jogo (true = era o último: vem aí o
    // ecrã de fim); um cartão certo antes disso só toca o som
    let acabou = false
    if (feito) acabou = aoAcertar?.()
    else tocarEfeito('certo')
    setPostos(novos)
    setSelecionado(null)
    setErro(null)
    setMensagem((anterior) => ({ tipo: feito ? 'fim' : 'boa', vez: (anterior?.vez ?? 0) + 1 }))
    if (feito && !acabou) temporizador.current = setTimeout(novaRonda, ESPERA_ENTRE_RONDAS)
  }

  /** Largou o cartão: em cima de que grupo? (Longe de todos: só volta para trás.) */
  function largar(id, ponto) {
    const grupo = ronda.grupos.find((g) => estaPorCima(ponto, grupos.current[g.id]))
    if (grupo) tentar(id, grupo.id)
  }

  if (!ronda) return null

  const feito = postos.length === ronda.animais.length
  const porGrupo = ronda.animais.length / ronda.grupos.length
  const cor = (id) => CORES[ronda.animais.findIndex((a) => a.id === id) % CORES.length]

  return (
    <>
      {/* Os cartões, em cima (o lugar dos que já foram fica vazio) */}
      <div className={styles.cartoes} key={`cartoes-${numero}`}>
        {ronda.animais.map(({ id }, i) =>
          postos.includes(id) ? (
            <span key={id} className={styles.comNome} aria-hidden="true">
              <span className={`${styles.nomeDoAnimal} ${styles.usado}`}>{NOMES[id]}</span>
              <span className={styles.lugarVazio} />
            </span>
          ) : (
            <motion.button
              key={id}
              type="button"
              className={`${styles.solto} ${selecionado === id ? styles.selecionado : ''}`}
              aria-label={NOMES[id]}
              aria-pressed={selecionado === id}
              drag
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ scale: 1.1, zIndex: 5 }}
              onDragEnd={(evento, info) => largar(id, info.point)}
              onTap={() => setSelecionado((s) => (s === id ? null : id))}
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06 }}
            >
              <span className={styles.comNome}>
                <span className={styles.nomeDoAnimal}>{NOMES[id]}</span>
                <Cartao id={id} cor={cor(id)} />
              </span>
            </motion.button>
          ),
        )}
      </div>

      {/* Os grupos, em baixo: uma casinha de árvore para cada um (2 ou 3) */}
      <div className={`${styles.grupos} ${ronda.grupos.length === 2 ? styles.grandes : ''}`} key={`grupos-${numero}`}>
        {ronda.grupos.map((grupo, i) => {
          const doGrupo = postos.filter((id) => ronda.animais.find((a) => a.id === id).grupo === grupo.id)
          const abana = erro?.grupo === grupo.id
          return (
            <motion.button
              key={abana ? `${grupo.id}-${erro.vez}` : grupo.id}
              ref={(el) => {
                grupos.current[grupo.id] = el
              }}
              type="button"
              className={`${styles.grupo} ${selecionado ? styles.aEspera : ''}`}
              onClick={() => selecionado && tentar(selecionado, grupo.id)}
              aria-label={grupo.nome}
              animate={abana ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
              transition={{ duration: 0.45 }}
            >
              <Casinha
                nome={grupo.nome}
                janelas={porGrupo}
                largura={LARGURA[ronda.grupos.length]}
                telhado={ronda.telhados[i]}
                exemplo={ronda.exemplos[grupo.id]}
                animais={doGrupo}
              />
            </motion.button>
          )
        })}
      </div>

      <BalaoMascote mensagem={mensagem} textos={{ fim: 'Boa!', boa: 'Isso!' }} className={styles.mensagem} />

      {feito && <Festa semente={`revestimento-${numero}`} origem={{ x: 50, y: 40 }} />}
    </>
  )
}

export default JogoRevestimento
