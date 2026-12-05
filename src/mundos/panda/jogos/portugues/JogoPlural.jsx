import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import Desenhos from './Desenhos'
import { sortearGeneros } from './regras/genero'
import { espacosDe, sortearCaixas } from './regras/plural'
import styles from './JogoPlural.module.css'

/** Tempo a festejar antes da ronda seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2400

/** Um lado da linha: a quantidade (ou o sinal do género), os desenhos e a palavra. */
function Lado({ linha, plural, genero, children }) {
  return (
    <>
      <span className={styles.desenhos} aria-hidden="true">
        {!genero && (plural ? 2 : 1)}
        <Desenhos imagem={linha.imagem} segundo={plural} genero={genero} />
      </span>
      {children}
    </>
  )
}

/** Cada linha nova aparece devagar, quando chega a sua vez. */
const APARECER = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35 } }

/** Se o ponto (onde o dedo largou) está em cima do elemento. */
function estaNo(elemento, { x, y }) {
  const c = elemento.getBoundingClientRect()
  const [px, py] = [x - window.scrollX, y - window.scrollY]
  return px >= c.left && px <= c.right && py >= c.top && py <= c.bottom
}

/**
 * "Plural ou singular": caixas com linhas, que aparecem uma a uma: só se vê
 * a linha a fazer (o espaço a brilhar) e as que já estão feitas. Em baixo, 3
 * palavras para o espaço; a certa fica lá escrita e aparece a linha seguinte.
 * Na variante do Difícil, em algumas linhas estão escritas as duas palavras e
 * faltam os desenhos: arrastam-se dos lados do ecrã para o quadrado certo.
 * Uma ronda são as linhas todas: no fim chama aoProxima().
 *
 * Com `genero` é o "Masculino e feminino": o masculino faz de singular e o
 * feminino de plural, e os desenhos levam o sinal ♂ ou ♀.
 *
 * Props: escalao ('5-6' ou '7-8'), genero, aoAcertar(), aoErrar(), aoProxima()
 */
function JogoPlural({ escalao, genero = false, aoAcertar, aoErrar, aoProxima }) {
  const [caixas, setCaixas] = useState(null) // ver sortearCaixas (null enquanto carrega)
  const [icones, setIcones] = useState([]) // os desenhos espalhados (só na variante)
  const [feitas, setFeitas] = useState([]) // os espaços já certos (ver espacosDe)
  const [mensagem, setMensagem] = useState(null) // { tipo, vez }
  const quadrados = useRef({}) // os lados das linhas de desenhos, por espaço
  const temporizador = useRef(null)
  const jaComecou = useRef(false)

  // (o jaComecou evita gastar palavras a dobrar em desenvolvimento)
  useEffect(() => {
    if (jaComecou.current) return
    jaComecou.current = true
    const sortear = genero ? sortearGeneros : sortearCaixas
    sortear(escalao).then((ronda) => {
      setCaixas(ronda.caixas)
      setIcones(ronda.icones)
    })
  }, [escalao, genero])

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  if (!caixas) return null
  const linhas = caixas.flat()
  // A linha a fazer agora (a primeira por acabar); só se veem ela e as de antes
  const atual = linhas.find((l) => !espacosDe(l).every((e) => feitas.includes(e)))
  const visiveis = atual ? linhas.slice(0, linhas.indexOf(atual) + 1) : linhas
  const linha = atual && !atual.deIcones ? atual : null // a de palavras, com as 3 opções em baixo
  const total = linhas.flatMap(espacosDe).length
  const nomes = genero ? ['masculino', 'feminino'] : ['singular', 'plural']
  const ganhou = feitas.length === total

  function errar() {
    aoErrar?.()
    setMensagem((m) => ({ tipo: 'erro', vez: (m?.vez ?? 0) + 1 }))
  }

  /** O espaço ficou certo: se era o último, ganhou a ronda. */
  function acertar(espaco) {
    const novas = [...feitas, espaco]
    setFeitas(novas)
    if (novas.length < total) {
      tocarEfeito('cubinho')
      setMensagem(null)
    } else {
      setMensagem((m) => ({ tipo: 'fim', vez: (m?.vez ?? 0) + 1 }))
      const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
      if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
    }
    return novas
  }

  function responder(palavra) {
    if (palavra !== linha.certa) {
      errar()
      return
    }
    acertar(linha.singular)
  }

  /** Largou um desenho: no seu quadrado, noutro (erro) ou fora (volta, sem erro). */
  function largar(icone, ponto) {
    const espaco = Object.keys(quadrados.current).find((e) => !feitas.includes(e) && estaNo(quadrados.current[e], ponto))
    if (espaco === icone.espaco) acertar(espaco)
    else if (espaco) errar()
  }

  return (
    <>
      <div className={`${styles.caixas} ${linhas.length > 6 ? styles.muitas : ''} ${icones.length > 0 ? styles.comIcones : ''}`} style={{ '--caixas': caixas.length }}>
        {/* Uma caixa só aparece quando chega a sua primeira linha */}
        {caixas.map((daCaixa, c) => daCaixa.some((l) => visiveis.includes(l)) && (
          <motion.div
            key={c}
            className={styles.caixa}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {daCaixa.filter((l) => visiveis.includes(l)).map((l) => {
              if (l.deIcones) {
                return (
                  <motion.div key={l.singular} className={styles.linha} {...APARECER}>
                    {espacosDe(l).map((espaco, i) => {
                      const cheio = feitas.includes(espaco)
                      return (
                        <div
                          key={espaco}
                          ref={(el) => {
                            quadrados.current[espaco] = el
                          }}
                          className={styles.lado}
                        >
                          <span className={`${styles.desenhos} ${styles.quadrado} ${cheio ? styles.feita : ''}`}>
                            {cheio && <Desenhos imagem={l.imagem} segundo={i === 1} genero={genero} />}
                          </span>
                          <span className={styles.palavra}>{i === 1 ? l.plural : l.singular}</span>
                        </div>
                      )
                    })}
                  </motion.div>
                )
              }
              const feita = feitas.includes(l.singular)
              return (
                <motion.div key={l.singular} className={styles.linha} {...APARECER}>
                  <div className={styles.lado}>
                    <Lado linha={l} plural={l.daPlural} genero={genero}>
                      <span className={styles.palavra}>{l.dado}</span>
                    </Lado>
                  </div>
                  <div
                    className={`${styles.lado} ${!feita && l === linha ? styles.escolhida : ''}`}
                    aria-label={feita ? l.certa : `${l.dado}: falta o ${nomes[l.daPlural ? 0 : 1]}`}
                  >
                    <Lado linha={l} plural={!l.daPlural} genero={genero}>
                      <span className={`${styles.palavra} ${styles.espaco} ${feita ? styles.feita : ''}`}>{feita ? l.certa : ''}</span>
                    </Lado>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        ))}
      </div>

      {/* Os desenhos espalhados, dos dois lados das caixas */}
      {icones
        .filter((icone) => !feitas.includes(icone.espaco) && visiveis.some((l) => espacosDe(l).includes(icone.espaco)))
        .map((icone) => (
          <div key={icone.espaco} className={styles.sitioDoIcone} style={{ left: `${icone.x}cqw`, top: `${icone.y}cqw` }}>
            <motion.button
              type="button"
              className={styles.icone}
              style={{ rotate: icone.inclinacao }}
              aria-label={`${icone.imagem}: ${nomes[icone.plural ? 1 : 0]}`}
              drag
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ scale: 1.1, rotate: 0 }}
              onDragEnd={(evento, info) => largar(icone, info.point)}
              onKeyDown={(e) => e.key === 'Enter' && acertar(icone.espaco)}
            >
              <Desenhos imagem={icone.imagem} segundo={icone.plural} genero={genero} />
            </motion.button>
          </div>
        ))}

      <BalaoMascote mensagem={mensagem} className={styles.mensagem} />
      {ganhou && <Festa semente={linhas[0].singular} origem={{ x: 50, y: 50 }} />}

      {/* As palavras para o espaço escolhido */}
      {linha && (
        <div className={styles.opcoes} role="group" aria-label="Palavras">
          {linha.opcoes.map((palavra) => (
            <motion.button
              key={`${linha.singular}-${palavra}`}
              type="button"
              className={styles.opcao}
              onClick={() => responder(palavra)}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileTap={{ scale: 0.92 }}
            >
              {palavra}
            </motion.button>
          ))}
        </div>
      )}
    </>
  )
}

export default JogoPlural
