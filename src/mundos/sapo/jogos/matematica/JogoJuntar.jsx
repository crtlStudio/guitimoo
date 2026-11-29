import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../../../comum/audio/efeitos'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import Festa from '../../../../comum/componentes/Festa'
import ConteudoDoPar from './ConteudoDoPar'
import { MESA, PECA, criarJuntar, estaoAEncaixar, lugarLivre, seTapam, sitiosDoEncaixe } from './regras/juntar'
import { lembrarRonda, novaRonda, saoPar } from './regras/ligar'
import styles from './JogoJuntar.module.css'

/** Tempo a festejar antes da pergunta seguinte (milissegundos). */
const ESPERA_DEPOIS_DE_ACERTAR = 2800

/** Quantos pinos tem um tijolo em cima: um por cada bocado deste tamanho (cqw), pelo menos 2. */
const LARGURA_DE_UM_PINO = 3.2

/**
 * Junta as peças (dentro da Matemática, no nível 4 da Ilha do Sapo): peças
 * de lego soltas pela mesa (tijolos de cor, com pinos em cima). Umas têm uma
 * quantidade (desenhos ou cubinhos); as outras têm o número, ou uma conta que
 * dá esse número (ex.: 3 + 2 =). A criança arrasta as peças (para onde
 * quiser) e põe cada uma por cima (ou por baixo) do seu par: certas,
 * encaixam e ficam presas; erradas, abanam e voltam para trás. Com todas
 * juntas: festa!
 * Fácil 3 pares, Médio 4, Difícil 5. Uma pergunta só: no fim chama aoProxima().
 *
 * Props: escalao, aoAcertar(), aoErrar(), aoProxima() (como nos outros jogos);
 * contas: 'nivel' (por omissão), 'nenhuma' ou 'todas' (cada número é uma conta)
 */
function JogoJuntar({ escalao, contas = 'nivel', aoAcertar, aoErrar, aoProxima }) {
  // A regra de ouro: outros números, outras contas e outros desenhos do que na ronda anterior
  const [ronda] = useState(() => novaRonda((antes) => criarJuntar(escalao, Math.random, antes, { contas })))
  useEffect(() => lembrarRonda(ronda.ligacoes), [ronda.ligacoes])
  const { pecas, pares } = ronda
  // Onde está cada peça agora (pelo id)
  const [sitios, setSitios] = useState(() => Object.fromEntries(pecas.map((p) => [p.id, { x: p.x, y: p.y, largura: p.largura }])))
  const [juntos, setJuntos] = useState([]) // os pares já encaixados
  const [ordem, setOrdem] = useState(() => pecas.map((p) => p.id)) // a última é a que fica por cima
  const [arrastada, setArrastada] = useState(null) // o id da peça que o dedo leva
  const [abana, setAbana] = useState(null) // { id, vez }: a peça encostada ao par errado
  const [mensagem, setMensagem] = useState(null)
  const mesa = useRef(null)
  const arrasto = useRef(null) // { id, pointerId, dedo: {x, y}, inicio: {x, y} }
  const temporizador = useRef(null)

  useEffect(() => () => clearTimeout(temporizador.current), [])

  const acabou = juntos.length === pares
  const falar = (tipo) => setMensagem((m) => ({ tipo, vez: (m?.vez ?? 0) + 1 }))

  /** Converte uma distância em píxeis do ecrã para cqw da mesa. */
  const emCqw = () => MESA.largura / mesa.current.getBoundingClientRect().width

  function pegar(evento, peca) {
    if (acabou || juntos.includes(peca.par)) return
    evento.preventDefault()
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
    arrasto.current = { id: peca.id, pointerId: evento.pointerId, dedo: { x: evento.clientX, y: evento.clientY }, inicio: sitios[peca.id] }
    setArrastada(peca.id)
    setOrdem((o) => [...o.filter((id) => id !== peca.id), peca.id])
  }

  function mexer(evento, peca) {
    const a = arrasto.current
    if (!a || a.id !== peca.id || a.pointerId !== evento.pointerId) return
    const escala = emCqw()
    const x = a.inicio.x + (evento.clientX - a.dedo.x) * escala
    const y = a.inicio.y + (evento.clientY - a.dedo.y) * escala
    // Sempre dentro da mesa (a orelha pode sair um bocadinho)
    setSitios((s) => ({
      ...s,
      [peca.id]: {
        largura: peca.largura,
        x: Math.min(MESA.largura - peca.largura, Math.max(0, x)),
        y: Math.min(MESA.altura - PECA.altura, Math.max(PECA.pinos, y)),
      },
    }))
  }

  function largar(evento, peca) {
    const a = arrasto.current
    if (!a || a.id !== peca.id) return
    arrasto.current = null
    setArrastada(null)
    const aqui = sitios[peca.id]
    // Está encostada a alguma peça do outro tipo (ainda solta)?
    const vizinha = pecas.find((o) => o.id !== peca.id && !juntos.includes(o.par) && estaoAEncaixar(peca, aqui, o, sitios[o.id]))
    // Largou na mesa: fica aí, mas nunca por cima de outra peça (desliza para o lugar livre mais perto)
    if (!vizinha) {
      const outras = pecas.filter((o) => o.id !== peca.id).map((o) => sitios[o.id])
      setSitios((s) => ({ ...s, [peca.id]: lugarLivre(aqui, outras) }))
      return
    }
    if (saoPar(peca.quadrado, vizinha.quadrado)) {
      // Encaixa mesmo por cima (ou por baixo) do par, e as duas ficam presas
      const encaixe = sitiosDoEncaixe(aqui, sitios[vizinha.id])
      const novos = { ...sitios, [peca.id]: encaixe.movida, [vizinha.id]: encaixe.fixa }
      // As peças soltas que ficaram tapadas pelo par afastam-se
      for (const o of pecas) {
        if (o.id === peca.id || o.id === vizinha.id || juntos.includes(o.par)) continue
        if (seTapam(novos[o.id], encaixe.movida) || seTapam(novos[o.id], encaixe.fixa)) {
          novos[o.id] = lugarLivre(novos[o.id], pecas.filter((x) => x.id !== o.id).map((x) => novos[x.id]))
        }
      }
      setSitios(novos)
      const agora = [...juntos, peca.par]
      setJuntos(agora)
      if (agora.length === pares) {
        falar('fim')
        const ultima = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
        if (!ultima) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
      } else {
        tocarEfeito('certo')
      }
    } else {
      // Não é o par: abana e volta para onde estava
      aoErrar?.()
      falar('erro')
      setAbana((b) => ({ id: peca.id, vez: (b?.vez ?? 0) + 1 }))
      setSitios((s) => ({ ...s, [peca.id]: a.inicio }))
    }
  }

  return (
    <>
      <motion.div
        ref={mesa}
        className={styles.mesa}
        style={{ width: `${MESA.largura}cqw`, height: `${MESA.altura}cqw` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="group"
        aria-label="Junta cada número à sua quantidade"
      >
        {pecas.map((peca, i) => {
          const { x, y } = sitios[peca.id]
          const junta = juntos.includes(peca.par)
          const aAbanar = abana?.id === peca.id
          const aArrastar = arrastada === peca.id
          // Encaixadas: a de cima fica por cima (tapa os pinos da de baixo)
          const doPar = pecas.find((o) => o.par === peca.par && o !== peca)
          const emCima = junta && y < sitios[doPar.id].y
          return (
            <motion.div
              key={aAbanar ? `${peca.id}-${abana.vez}` : peca.id}
              className={`${styles.peca} ${junta ? styles.junta : ''} ${aArrastar ? styles.aArrastar : ''}`}
              style={{
                left: `${x}cqw`,
                top: `${y}cqw`,
                width: `${peca.largura}cqw`,
                height: `${PECA.altura}cqw`,
                zIndex: junta ? (emCima ? 2 : 1) : 3 + ordem.indexOf(peca.id),
                '--cor': peca.cor,
              }}
              onPointerDown={(e) => pegar(e, peca)}
              onPointerMove={(e) => mexer(e, peca)}
              onPointerUp={(e) => largar(e, peca)}
              onPointerCancel={(e) => largar(e, peca)}
              aria-label={peca.tipo === 'numero' ? `Peça do ${peca.quadrado.numero}` : `Peça com ${peca.quadrado.numero} desenhos`}
              initial={aAbanar ? false : { opacity: 0, scale: 0.8 }}
              animate={aAbanar ? { x: [0, -8, 8, -4, 4, 0] } : { opacity: 1, scale: aArrastar ? 1.06 : 1 }}
              transition={aAbanar ? { duration: 0.4 } : { delay: aArrastar ? 0 : 0.05 * i, duration: 0.2 }}
            >
              {/* Os pinos, em cima */}
              <span className={styles.pinos} style={{ height: `${PECA.pinos}cqw`, top: `${-PECA.pinos}cqw` }} aria-hidden="true">
                {Array.from({ length: Math.max(2, Math.round(peca.largura / LARGURA_DE_UM_PINO)) }, (_, p) => (
                  <span key={p} className={styles.pino} />
                ))}
              </span>
              {/* A etiqueta clara, com o número, a conta ou a quantidade */}
              <span className={styles.etiqueta}>
                <ConteudoDoPar quadrado={peca.quadrado} largura={peca.largura * 0.84} altura={PECA.altura * 0.78} />
              </span>
            </motion.div>
          )
        })}
      </motion.div>

      <BalaoMascote
        mensagem={mensagem}
        textos={{
          fim: 'Boa! Juntaste todas!',
          erro: 'Essas não dão o mesmo! Conta outra vez.',
        }}
        className={styles.mensagem}
      />

      {acabou && <Festa semente={`juntar-${pecas.map((p) => p.quadrado.numero).join('-')}`} origem={{ x: 48, y: 40 }} />}
    </>
  )
}

export default JogoJuntar
