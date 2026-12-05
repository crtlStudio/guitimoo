import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import BalaoMascote from '../../../../comum/componentes/BalaoMascote'
import DedoFantasma from '../../../../comum/componentes/DedoFantasma'
import Festa from '../../../../comum/componentes/Festa'
import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'
import { entreOsDoMeio } from '../../../../comum/componentes/entreOsDoMeio'
import { comMaiuscula, criarRondaInicial, palavrasDaRonda, partesDaPalavra } from './regras/inicial'
import styles from './JogoInicial.module.css'

const ESPERA_DEPOIS_DE_ACERTAR = 2800 // milissegundos até à ronda seguinte

/** As palavras que já saíram (no alvo ou nas opções): não se repetem, também no "Jogar outra vez". */
let usadas = []

/** Uma ronda nova deste tipo, com palavras que ainda não saíram. */
function rondaNova(tipo) {
  const ronda = criarRondaInicial(usadas, Math.random, tipo)
  usadas = [...(ronda.recomecou ? [] : usadas), ...palavrasDaRonda(ronda)]
  return ronda
}

/** O que o Panda pede em cada tipo. */
const PEDIDOS = {
  inicio: 'Qual começa pela mesma letra?',
  fim: 'Qual acaba na mesma letra?',
  rima: 'Qual rima?',
}

/** As cores dos vagões e das bolas (uma por opção). */
const CORES = ['#4a90e2', '#3fa34d', '#f2b01e', '#9b6ad6']

/** Abanão de uma opção errada (a chave do botão muda a cada erro, para repetir). */
const ABANAR = { x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } }

/** O desenho e a palavra, com a parte parecida a vermelho (com `vermelho`). */
function Palavra({ palavra, tipo, vermelho, desenho }) {
  const [antes, meio, depois] = partesDaPalavra(palavra, tipo)
  return (
    <>
      <ImagemPalavra palavra={palavra} className={desenho} />
      <span className={styles.palavra} style={{ '--letras': palavra.length }}>
        {antes}
        <span className={vermelho ? styles.vermelha : ''}>{meio}</span>
        {depois}
      </span>
    </>
  )
}

/** A chave de um botão de opção: muda a cada erro nele, para o abanão repetir. */
const chaveDe = (opcao, abana) => (abana?.palavra === opcao ? `${opcao}-${abana.vez}` : opcao)

/** As props de um botão de opção: tocar, abanar se errado, entrar com `entrada`. */
function propsDaOpcao(opcao, i, { certa, abana, escolher }, entrada) {
  const aAbanar = abana?.palavra === opcao
  return {
    type: 'button',
    'aria-label': comMaiuscula(opcao),
    disabled: certa,
    onClick: () => escolher(opcao),
    initial: aAbanar ? false : entrada.de,
    animate: aAbanar ? ABANAR : entrada.para,
    transition: { delay: 0.4 + i * 0.12, ...entrada.transicao },
    whileTap: { scale: 0.92 },
  }
}

// ---------- Letra inicial: o comboio ----------
// A palavra vai na locomotiva (à frente, como a primeira letra vai à frente
// da palavra); o vagão certo engata atrás dela e o comboio parte.

function Vagao({ palavra, cor, vermelho }) {
  return (
    <>
      <span className={styles.caixaDoVagao} style={{ '--cor': cor }}>
        <span className={styles.painel}>
          <Palavra palavra={palavra} tipo="inicio" vermelho={vermelho} desenho={styles.desenhoPequeno} />
        </span>
      </span>
      <span className={styles.rodas} aria-hidden="true">
        <span className={styles.roda} />
        <span className={styles.roda} />
      </span>
    </>
  )
}

function Comboio({ ronda, certa, ...resto }) {
  const corDe = (opcao) => CORES[ronda.opcoes.indexOf(opcao)]
  return (
    // Tudo dentro do ecrã do jogo: o comboio, ao partir, desaparece na borda da imagem
    <div className={styles.recorte}>
      <span className={styles.carris} aria-hidden="true" />
      <motion.div
        className={styles.comboio}
        initial={{ x: '-80cqw' }}
        animate={{ x: certa ? '120cqw' : '0cqw' }}
        transition={certa ? { delay: 0.9, duration: 1.2, ease: 'easeIn' } : { type: 'spring', stiffness: 60, damping: 14 }}
      >
        <div className={styles.locomotiva} aria-label={comMaiuscula(ronda.alvo)}>
          <span className={styles.chamine} aria-hidden="true" />
          <span className={styles.cabine} aria-hidden="true" />
          <span className={styles.caixaDoVagao} style={{ '--cor': '#e5483f' }}>
            <span className={styles.painel}>
              <Palavra palavra={ronda.alvo} tipo="inicio" vermelho desenho={styles.desenhoPequeno} />
            </span>
          </span>
          <span className={styles.rodas} aria-hidden="true">
            <span className={styles.roda} />
            <span className={styles.roda} />
          </span>
        </div>
        {certa && (
          <motion.div layoutId={`opcao-${ronda.certa}`} className={styles.vagao}>
            <span className={styles.engate} aria-hidden="true" />
            <Vagao palavra={ronda.certa} cor={corDe(ronda.certa)} vermelho />
          </motion.div>
        )}
      </motion.div>

      <div className={styles.fila} data-opcoes role="group" aria-label={PEDIDOS.inicio}>
        {ronda.opcoes.map((opcao, i) =>
          certa && opcao === ronda.certa ? (
            <span key={opcao} className={styles.vagaoVazio} />
          ) : (
            <motion.button
              key={chaveDe(opcao, resto.abana)}
              layoutId={`opcao-${opcao}`}
              className={`${styles.botao} ${styles.vagao}`}
              {...propsDaOpcao(opcao, i, { certa, ...resto }, { de: { opacity: 0, x: '30cqw' }, para: { opacity: 1, x: '0cqw' } })}
            >
              <Vagao palavra={opcao} cor={CORES[i]} />
            </motion.button>
          ),
        )}
      </div>
    </div>
  )
}

// ---------- Letra final: as bolas de sabão ----------
// As palavras flutuam em bolas de sabão; a certa rebenta e a palavra vai
// para a bola parada ao lado da do alvo (que também é uma bola, parada).

function Bolhas({ ronda, certa, ...resto }) {
  return (
    <>
      <div className={styles.par}>
        <div className={`${styles.bolha} ${styles.bolhaParada} ${styles.bolhaAlvo}`} style={{ '--cor': '#f28bb0' }} aria-label={comMaiuscula(ronda.alvo)}>
          <span className={styles.dentroDaBolha}>
            <Palavra palavra={ronda.alvo} tipo="fim" vermelho desenho={styles.desenho} />
          </span>
        </div>
        {/* O lugar vazio (uma bola tracejada); a palavra certa entra numa bola nova */}
        <div
          className={certa ? `${styles.bolha} ${styles.bolhaParada}` : styles.bolhaTracejada}
          style={{ '--cor': CORES[ronda.opcoes.indexOf(ronda.certa)] }}
        >
          {certa && (
            <motion.span layoutId={`opcao-${ronda.certa}`} className={styles.dentroDaBolha}>
              <Palavra palavra={ronda.certa} tipo="fim" vermelho desenho={styles.desenho} />
            </motion.span>
          )}
        </div>
      </div>

      <div className={styles.fila} data-opcoes role="group" aria-label={PEDIDOS.fim}>
        {ronda.opcoes.map((opcao, i) =>
          certa && opcao === ronda.certa ? (
            // A bola rebenta: um anel que cresce e desaparece
            <span key={opcao} className={styles.bolhaVazia}>
              <motion.span className={styles.estouro} initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.4 }} />
            </span>
          ) : (
            // A bola sobe e desce devagar, cada uma ao seu ritmo
            <motion.span
              key={opcao}
              className={styles.flutua}
              animate={{ y: ['0cqw', '-1.4cqw', '0cqw'] }}
              transition={{ duration: 2.2 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.button
                key={chaveDe(opcao, resto.abana)}
                className={`${styles.botao} ${styles.bolha}`}
                style={{ '--cor': CORES[i] }}
                {...propsDaOpcao(opcao, i, { certa, ...resto }, { de: { scale: 0 }, para: { scale: 1 }, transicao: { type: 'spring', stiffness: 200, damping: 12 } })}
              >
                <motion.span layoutId={`opcao-${opcao}`} className={styles.dentroDaBolha}>
                  <Palavra palavra={opcao} tipo="fim" desenho={styles.desenhoPequeno} />
                </motion.span>
              </motion.button>
            </motion.span>
          ),
        )}
      </div>
    </>
  )
}

// ---------- Rimas: a grua ----------
// No contentor estão a palete da palavra e um lugar vazio; o cabo da grua
// desce, apanha a palete que rima, sobe, leva-a e pousa-a no contentor.

/** Onde ficam as paletes de baixo (o centro, em cqw) e o lugar vazio no contentor. */
const X_DAS_PALETES = [21.5, 40.5, 59.5, 78.5]
// (as contas: a lança acaba em y = 9,5; as paletes de baixo começam em y = 40,5 e
//  têm 13 de altura; o lugar no contentor começa em y = 24,5)
const LUGAR_NO_CONTENTOR = { x: 39.25, subida: -30.5, descida: -16 } // y: quanto sobe e onde pousa (desde a fila)
const CABO = { fila: 31, cima: 0.5, contentor: 15 } // o comprimento do cabo (da lança até à palete) em cada sítio
const TEMPO_DA_GRUA = { duration: 2.6, times: [0, 0.17, 0.45, 0.72, 0.88, 1], ease: 'easeInOut' }

/** Uma palete de madeira com uma caixa de cartão: o desenho e a palavra. */
function Palete({ palavra, vermelho }) {
  return (
    <>
      <span className={styles.caixaDeCartao}>
        <Palavra palavra={palavra} tipo="rima" vermelho={vermelho} desenho={styles.desenhoPequeno} />
      </span>
      <span className={styles.estrado} aria-hidden="true" />
    </>
  )
}

function Grua({ ronda, certa, ...resto }) {
  const i = ronda.opcoes.indexOf(ronda.certa)
  const dx = `${LUGAR_NO_CONTENTOR.x - X_DAS_PALETES[i]}cqw`
  const { subida, descida } = LUGAR_NO_CONTENTOR
  return (
    <div className={styles.recorte}>
      {/* A grua: a torre e a lança, lá em cima */}
      <span className={styles.torre} aria-hidden="true" />
      <span className={styles.lanca} aria-hidden="true" />

      {/* O contentor aberto: a palete da palavra e o lugar vazio */}
      <div className={styles.contentor}>
        <span className={styles.palete} aria-label={comMaiuscula(ronda.alvo)}>
          <Palete palavra={ronda.alvo} vermelho />
        </span>
        <span className={styles.lugarDaPalete} />
      </div>

      <div className={`${styles.fila} ${styles.filaDePaletes}`} data-opcoes role="group" aria-label={PEDIDOS.rima}>
        {ronda.opcoes.map((opcao, n) =>
          certa && opcao === ronda.certa ? (
            // A grua leva-a: o cabo desce, sobe com ela, anda até ao contentor e pousa-a
            // (o cabo desce da lança, encolhe enquanto a palete sobe, e no fim volta a subir)
            <motion.span
              key={opcao}
              className={`${styles.palete} ${styles.levada}`}
              animate={{ x: ['0cqw', '0cqw', '0cqw', dx, dx, dx], y: ['0cqw', '0cqw', `${subida}cqw`, `${subida}cqw`, `${descida}cqw`, `${descida}cqw`] }}
              transition={TEMPO_DA_GRUA}
            >
              <motion.span
                className={styles.cabo}
                initial={{ scaleY: 0, height: `${CABO.fila}cqw` }}
                animate={{
                  scaleY: [0, 1, 1, 1, 1, 0],
                  height: [CABO.fila, CABO.fila, CABO.cima, CABO.cima, CABO.contentor, CABO.contentor].map((c) => `${c}cqw`),
                }}
                transition={TEMPO_DA_GRUA}
                aria-hidden="true"
              />
              <Palete palavra={opcao} vermelho />
            </motion.span>
          ) : (
            <motion.button
              key={chaveDe(opcao, resto.abana)}
              className={`${styles.botao} ${styles.palete}`}
              {...propsDaOpcao(opcao, n, { certa, ...resto }, { de: { opacity: 0, y: '6cqw' }, para: { opacity: 1, y: '0cqw' } })}
            >
              <Palete palavra={opcao} />
            </motion.button>
          ),
        )}
      </div>
    </div>
  )
}

/** O cenário de cada tipo (as instruções usam-nos nas demonstrações). */
export const CENAS = { inicio: Comboio, fim: Bolhas, rima: Grua }

/**
 * As palavras parecidas: uma palavra com uma parte a vermelho e 4 para
 * escolher, só uma parecida com ela. Cada tipo tem o seu cenário:
 * - 'inicio' (Letra inicial): o comboio; o vagão certo engata na locomotiva e o comboio parte
 * - 'fim' (Letra final): bolas de sabão; a certa rebenta e a palavra pousa ao lado
 * - 'rima' (Rimas): a grua; leva a palete que rima para o contentor
 * Tocar na certa: festa; numa errada: abana. Uma ronda só: no fim chama aoProxima().
 *
 * Props: tipo ('inicio', 'fim' ou 'rima'), aoAcertar(), aoErrar(), aoProxima()
 */
function JogoInicial({ tipo, aoAcertar, aoErrar, aoProxima }) {
  const [ronda] = useState(() => rondaNova(tipo))
  const [certa, setCerta] = useState(false)
  const [abana, setAbana] = useState(null) // { palavra, vez }: a errada que abana
  const [mensagem, setMensagem] = useState({ tipo: 'pedido', vez: 0 })
  const temporizador = useRef(null)

  // Ao sair, cancela a passagem para a ronda seguinte
  useEffect(() => () => clearTimeout(temporizador.current), [])

  function escolher(palavra) {
    if (certa) return // já acertou: espera pela ronda seguinte
    if (palavra === ronda.certa) {
      setCerta(true)
      setMensagem((m) => ({ tipo: 'fim', vez: m.vez + 1 }))
      const acabou = aoAcertar?.() // true = era a última: vem aí o ecrã de fim
      if (!acabou) temporizador.current = setTimeout(() => aoProxima?.(), ESPERA_DEPOIS_DE_ACERTAR)
    } else {
      aoErrar?.()
      setAbana((a) => ({ palavra, vez: (a?.vez ?? 0) + 1 }))
      setMensagem((m) => ({ tipo: 'erro', vez: m.vez + 1 }))
    }
  }

  // A ajuda (3 s parada): o dedo toca entre as opções do meio (nunca na certa)
  const gesto = certa ? null : { chave: `parecidas-${tipo}`, tipo: 'tocar', em: () => entreOsDoMeio('[data-opcoes]') }
  const Cena = CENAS[ronda.tipo]

  return (
    <>
      <DedoFantasma gesto={gesto} />
      <Cena ronda={ronda} certa={certa} abana={abana} escolher={escolher} />
      <BalaoMascote
        mensagem={mensagem}
        textos={{ pedido: PEDIDOS[ronda.tipo], fim: 'Boa!', erro: `Essa não! ${PEDIDOS[ronda.tipo]}` }}
        className={styles.mensagem}
      />
      {certa && <Festa semente={`parecidas-${ronda.alvo}`} origem={{ x: 50, y: 30 }} />}
    </>
  )
}

export default JogoInicial
