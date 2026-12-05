import { LayoutGroup, motion } from 'motion/react'
import { Cena, Dedo, InstrucoesEmPaineis, Visto } from '../../../../comum/componentes/demonstracao/Demonstracao'
import { usePassos } from '../../../../comum/componentes/demonstracao/usePassos'
import CabecaMascote from '../../../../comum/componentes/CabecaMascote'
import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'
import { NIVEIS_DA_CAIXA } from './regras/caixa'
import { ABECEDARIO } from './regras/cruzadas'
import { corDaPalavra } from './cores'
import { CENAS } from './JogoInicial'
import {
  BALAO,
  CAIXA,
  CRUZADAS,
  DESENHOS,
  FALHAS,
  FORMAR,
  FRASE,
  GENERO,
  INICIAL,
  LETRAS,
  PASSOS_INICIAL,
  PASSOS_RIMA,
  RIMA,
  FIM,
  PASSOS_FIM,
  ORDEM,
  PASSOS_CRUZADAS,
  PASSOS_DESENHOS,
  PASSOS_FALHAS,
  PASSOS_FORMAR,
  PASSOS_FRASE,
  PASSOS_GENERO,
  PASSOS_LETRA,
  PASSOS_ORDEM,
  PASSOS_PLURAL,
  PASSOS_SILABAS,
  PLURAL,
  SILABAS,
  PASSOS_SOPA_DIFICIL,
  PASSOS_SOPA_MEDIO,
  SOPA_DIFICIL,
  SOPA_MEDIO,
  cubosDaCaixa,
  passosDaCaixa,
} from './passosDasInstrucoes'
import Desenhos from './Desenhos'
import PecaLetra from './PecaLetra'
import styles from './Instrucoes.module.css'

/** Posição pelo centro: left/top em cqw da cena. */
const sitio = (x, y) => ({ left: `${x}cqw`, top: `${y}cqw` })

/** O que o dedo leva no Português: um cubo com uma letra. */
function desenharLevado(letra) {
  return <span className={`${styles.cubo} ${styles.levado}`}>{letra}</span>
}

// ---------- 1. Fácil: o balão da letra ----------

/** O balão com o G (e o gato) e, em baixo, as letras: o dedo toca no G. */
function DemoLetra({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_LETRA, aCorrer, aoAcabar)

  return (
    <Cena>
      <div className={styles.balao} style={sitio(BALAO.x, BALAO.y)}>
        <span className={styles.letraGrande}>{BALAO.letra}</span>
        <span className={styles.exemploDoBalao}>
          <ImagemPalavra palavra={BALAO.palavra} emoji={BALAO.emoji} className={styles.imagemDoBalao} />
          <span>
            <span className={styles.destaque}>{BALAO.palavra[0]}</span>
            {BALAO.palavra.slice(1)}
          </span>
        </span>
      </div>

      {LETRAS.letras.map((letra, i) => {
        const certa = i === LETRAS.certa && estado.tocada
        return (
          <motion.span
            key={letra}
            className={`${styles.letra} ${certa ? styles.letraCerta : ''}`}
            style={sitio(LETRAS.x[i], LETRAS.y)}
            animate={{ scale: certa ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.45 }}
          >
            {letra}
          </motion.span>
        )
      })}

      {estado.certo && <Visto x={88} y={14} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- As palavras parecidas ----------

/**
 * O cenário do jogo (o comboio, as bolas de sabão ou a grua) com uma ronda
 * fixa: o dedo aponta para a parte vermelha e toca na parecida, que vai
 * para o seu lugar como no jogo. O LayoutGroup separa as demonstrações (as
 * mesmas palavras podem estar em mais de um painel).
 */
function DemoParecidas({ exemplo, passos, aCorrer, aoAcabar }) {
  const estado = usePassos(passos, aCorrer, aoAcabar)
  const CenaDoJogo = CENAS[exemplo.ronda.tipo]
  return (
    <Cena>
      <LayoutGroup id={`demo-${exemplo.ronda.tipo}`}>
        <CenaDoJogo ronda={exemplo.ronda} certa={estado.tocada} abana={null} escolher={() => {}} />
      </LayoutGroup>
      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

/** Letra inicial: o comboio (SOL → SAPO). */
const DemoInicial = (props) => <DemoParecidas exemplo={INICIAL} passos={PASSOS_INICIAL} {...props} />

/** Letra final: as bolas de sabão (CASA → FADA). */
const DemoFim = (props) => <DemoParecidas exemplo={FIM} passos={PASSOS_FIM} {...props} />

/** Rimas: a grua leva a palete para o contentor (GATO → SAPATO). */
const DemoRima = (props) => <DemoParecidas exemplo={RIMA} passos={PASSOS_RIMA} {...props} />

// ---------- O puzzle da palavra ----------

/** A palavra com uma peça em falta; o dedo afasta a peça de cima e leva a certa ao lugar. */
function DemoFalhas({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_FALHAS, aCorrer, aoAcabar)
  const lugar = [FALHAS.xDosLugares[FALHAS.falta], FALHAS.yDosLugares]
  const ir = { duration: 0.8, ease: 'easeInOut' }

  return (
    <Cena>
      <span className={styles.imagemDasFalhas} style={sitio(50, 10)}>
        <ImagemPalavra palavra={FALHAS.palavra} emoji={FALHAS.emoji} />
      </span>

      {[...FALHAS.palavra].map((letra, i) => (
        <span key={i} className={styles.peca} style={sitio(FALHAS.xDosLugares[i], FALHAS.yDosLugares)}>
          <PecaLetra letra={i === FALHAS.falta ? '' : letra} tracejada={i === FALHAS.falta} />
        </span>
      ))}

      {FALHAS.outras.map(({ letra, x, y }) => (
        <span key={letra} className={styles.peca} style={sitio(x, y)}>
          <PecaLetra letra={letra} />
        </span>
      ))}
      <motion.span
        className={`${styles.peca} ${estado.certo ? styles.pecaCerta : ''}`}
        initial={false}
        animate={{ ...sitio(...(estado.posta ? lugar : FALHAS.T)), scale: estado.pegou === 'T' ? 1.1 : 1 }}
        transition={ir}
      >
        <PecaLetra letra="T" />
      </motion.span>
      <motion.span
        className={`${styles.peca} ${styles.pecaS}`}
        initial={false}
        animate={{ ...sitio(...(estado.afastada ? FALHAS.sLonge : FALHAS.S)), scale: estado.pegou === 'S' ? 1.1 : 1 }}
        transition={ir}
      >
        <PecaLetra letra="S" />
      </motion.span>

      {estado.certo && <Visto x={88} y={10} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Conta as sílabas ----------

/** A imagem e a palavra; o dedo toca no 2 e a palavra divide-se: GA TO. */
function DemoSilabas({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_SILABAS, aCorrer, aoAcabar)

  return (
    <Cena>
      <span className={styles.imagemDasFalhas} style={sitio(50, 9)}>
        <ImagemPalavra palavra={SILABAS.silabas.join('')} />
      </span>
      <div className={styles.silabas} style={sitio(50, 23.5)}>
        {estado.certo ? SILABAS.silabas.map((s) => <span key={s}>{s}</span>) : SILABAS.silabas.join('')}
      </div>

      <p className={styles.pergunta} style={sitio(50, 36)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        Quantas sílabas tem?
      </p>

      {SILABAS.opcoes.map((n, i) => (
        <span
          key={n}
          className={`${styles.letra} ${estado.certo && n === SILABAS.silabas.length ? styles.letraCerta : ''}`}
          style={sitio(SILABAS.x[i], SILABAS.y)}
        >
          {n}
        </span>
      ))}

      {estado.certo && <Visto x={88} y={14} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

/** O 2.º desafio (Difícil): o dedo leva as letras para as caixas das sílabas. */
function DemoFormar({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_FORMAR, aCorrer, aoAcabar)

  return (
    <Cena>
      <span className={styles.imagemDasFalhas} style={sitio(50, 9)}>
        <ImagemPalavra palavra={FORMAR.letras.join('')} />
      </span>
      <p className={styles.pergunta} style={sitio(50, 36)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        Forma as sílabas!
      </p>

      {FORMAR.xDasCaixas.map((x, s) => (
        <span
          key={x}
          className={`${styles.caixaDaSilaba} ${estado.postas >= (s + 1) * 2 ? styles.caixaCheia : ''}`}
          style={sitio(x, FORMAR.yDasCaixas)}
        />
      ))}
      {FORMAR.letras.map((letra, i) => (
        <motion.span
          key={letra}
          className={`${styles.letra} ${styles.letraDaSilaba}`}
          initial={false}
          animate={{
            ...(i < estado.postas ? sitio(FORMAR.xNasCaixas[i], FORMAR.yDasCaixas) : sitio(FORMAR.xDasLetras[i], FORMAR.yDasLetras)),
            scale: estado.pegou === i ? 1.15 : 1,
          }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
        >
          {letra}
        </motion.span>
      ))}

      {estado.certo && <Visto x={88} y={14} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Completa a frase ----------

/** A frase com uma palavra em falta; o dedo toca na palavra certa, em baixo. */
function DemoFrase({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_FRASE, aCorrer, aoAcabar)

  return (
    <Cena>
      <p className={styles.pergunta} style={sitio(50, 8)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        Completa a frase!
      </p>
      <p className={styles.frase} style={sitio(50, 26)}>
        {FRASE.antes}
        <span className={`${styles.espaco} ${estado.posta ? styles.espacoCerto : ''}`}>{estado.posta ? FRASE.falta : ''}</span>.
      </p>

      {FRASE.opcoes.map((palavra, i) => (
        <span
          key={palavra}
          className={styles.palavraSolta}
          style={{ ...sitio(FRASE.x[i], FRASE.y), opacity: estado.posta && palavra === FRASE.falta ? 0 : 1 }}
        >
          {palavra}
        </span>
      ))}

      {estado.certo && <Visto x={90} y={10} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Ordena a frase ----------

/** A caixa de madeira com espaços vazios; as placas vão para lá, pela ordem da frase. */
function DemoOrdem({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_ORDEM, aCorrer, aoAcabar)

  return (
    <Cena>
      <p className={styles.pergunta} style={sitio(50, 8)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        Ordena a frase!
      </p>
      <span className={styles.caixaDeMadeira} style={sitio(50, ORDEM.yDosEspacos)} />
      {ORDEM.xDosEspacos.map((x) => (
        <span key={x} className={styles.espacoDeMadeira} style={sitio(x, ORDEM.yDosEspacos)} />
      ))}

      {ORDEM.palavras.map((palavra, i) => (
        <motion.span
          key={palavra}
          className={styles.placa}
          initial={false}
          animate={i < estado.postas ? sitio(ORDEM.xDosEspacos[i], ORDEM.yDosEspacos) : sitio(ORDEM.xDasPlacas[i], ORDEM.yDasPlacas)}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {palavra}
        </motion.span>
      ))}

      {estado.certo && <Visto x={90} y={10} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Plural ou singular ----------

/** Um lado com a palavra e o outro com a palavra por descobrir: o dedo toca na certa. */
function DemoPlural({ aCorrer, aoAcabar, genero = false }) {
  const estado = usePassos(genero ? PASSOS_GENERO : PASSOS_PLURAL, aCorrer, aoAcabar)
  const exemplo = genero ? GENERO : PLURAL

  return (
    <Cena>
      <p className={styles.pergunta} style={sitio(50, 6)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        {genero ? 'Masculino e feminino!' : 'Plural ou singular?'}
      </p>
      <span className={styles.desenhosDoPlural} style={sitio(27, 21)}>
        {!genero && 1} <Desenhos imagem={exemplo.dado} genero={genero} />
      </span>
      <span className={styles.desenhosDoPlural} style={sitio(73, 21)}>
        {!genero && 2} <Desenhos imagem={genero ? exemplo.certa : exemplo.dado} segundo genero={genero} />
      </span>
      <span className={styles.palavraDoPlural} style={sitio(27, 37)}>
        {exemplo.dado}
      </span>
      <span className={`${styles.palavraDoPlural} ${styles.espacoDoPlural} ${estado.certo ? styles.espacoCerto : ''}`} style={sitio(73, 37)}>
        {estado.certo ? exemplo.certa : ''}
      </span>

      {exemplo.opcoes.map((palavra, i) => (
        <span key={palavra} className={`${styles.palavraSolta} ${styles.opcaoDoPlural}`} style={sitio(PLURAL.x[i], PLURAL.y)}>
          {palavra}
        </span>
      ))}

      {estado.certo && <Visto x={92} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

/** A variante (Difícil): as palavras escritas; o dedo leva os desenhos aos quadrados. */
function DemoDesenhos({ aCorrer, aoAcabar, genero = false }) {
  const estado = usePassos(PASSOS_DESENHOS, aCorrer, aoAcabar)

  return (
    <Cena>
      <p className={styles.pergunta} style={sitio(50, 6)}>
        <span className={styles.cabeca}>
          <CabecaMascote />
        </span>
        {genero ? 'Ele ou ela?' : 'Um ou mais?'}
      </p>
      {DESENHOS.xDosQuadrados.map((x, i) => (
        <span key={x}>
          <span
            className={`${styles.caixaDaSilaba} ${estado.postos > i ? styles.caixaCheia : ''}`}
            style={sitio(x, DESENHOS.yDosQuadrados)}
          />
          <span className={styles.palavraDoPlural} style={sitio(x, 38)}>
            {i === 0 ? DESENHOS.palavra : genero ? DESENHOS.feminino : DESENHOS.plural}
          </span>
        </span>
      ))}
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className={styles.desenhosDoPlural}
          initial={false}
          animate={estado.postos > i ? sitio(DESENHOS.xDosQuadrados[i], DESENHOS.yDosQuadrados) : sitio(DESENHOS.xSoltos[i], DESENHOS.ySoltos)}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        >
          <Desenhos imagem={DESENHOS.palavra} segundo={i === 1} genero={genero} />
        </motion.span>
      ))}

      {estado.certo && <Visto x={92} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Masculino e feminino ----------

const DemoGenero = (props) => <DemoPlural {...props} genero />
const DemoDesenhosDoGenero = (props) => <DemoDesenhos {...props} genero />

// ---------- Palavras cruzadas ----------

/** A letra que o dedo leva: por baixo dele, com o centro na ponta (o tamanho do dedo é 13). */
function desenharLetraLevada(letra) {
  return (
    <span className={styles.letraDoAbecedario} style={sitio(5.6, 0.9)}>
      {letra}
    </span>
  )
}

/** O abecedário em cima; o dedo leva as letras de SOL e de LUA, que se cruzam no L. */
function DemoCruzadas({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_CRUZADAS, aCorrer, aoAcabar)

  return (
    <Cena>
      {ABECEDARIO.map((letra, i) => (
        <span key={letra} className={styles.letraDoAbecedario} style={sitio(...CRUZADAS.sitio(i))}>
          {letra}
        </span>
      ))}
      <span className={styles.desenhosDoPlural} style={{ ...sitio(30, 33), fontSize: '7cqw' }}>
        <ImagemPalavra palavra="SOL" />
      </span>
      <span className={styles.desenhosDoPlural} style={{ ...sitio(60, 23), fontSize: '6cqw' }}>
        <ImagemPalavra palavra="LUA" />
      </span>
      {CRUZADAS.casas.map(({ letra, x, y }, i) => (
        <span key={letra} className={`${styles.casaCruzada} ${i < estado.postas ? styles.caixaCheia : ''}`} style={sitio(x, y)}>
          {i < estado.postas ? letra : ''}
        </span>
      ))}

      {estado.certo && <Visto x={30} y={52} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={desenharLetraLevada} />
    </Cena>
  )
}

// ---------- 2. Médio e Difícil: a sopa de letras ----------

/**
 * A grelha à esquerda e, à direita, o que procurar (a imagem e a palavra).
 * O dedo arrasta por cima de cada palavra: as letras ficam amarelas e,
 * no fim, com a cor da palavra (como no jogo a sério).
 */
function DemoSopa({ sopa, passos, aCorrer, aoAcabar }) {
  const estado = usePassos(passos, aCorrer, aoAcabar)
  const { grelha, letras, palavras } = sopa
  const lado = letras.length

  /** A cor da célula: a da palavra encontrada a que pertence (ou nenhuma). */
  const corDaCelula = (l, c) => {
    const n = estado.encontradas.find((k) => palavras[k].celulas.some(([ll, cc]) => ll === l && cc === c))
    return n === undefined ? null : corDaPalavra(estado.encontradas.indexOf(n))
  }
  const marcada = (l, c) => estado.marcadas.some(([ll, cc]) => ll === l && cc === c)

  // As palavras à direita, umas por baixo das outras, centradas na altura
  const yDaPalavra = (n) => 31.5 + (n - (palavras.length - 1) / 2) * 22

  return (
    <Cena>
      <div
        className={styles.grelha}
        style={{
          left: `${grelha.x}cqw`,
          top: `${grelha.y}cqw`,
          width: `${grelha.lado}cqw`,
          '--lado': lado,
        }}
      >
        {letras.flatMap((linha, l) =>
          [...linha].map((letra, c) => {
            const cor = corDaCelula(l, c)
            return (
              <span
                key={`${l}-${c}`}
                className={`${styles.celula} ${marcada(l, c) ? styles.marcada : ''} ${cor ? styles.encontrada : ''}`}
                style={cor ? { '--cor': cor } : undefined}
              >
                {letra}
              </span>
            )
          }),
        )}
      </div>

      {palavras.map(({ palavra, emoji }, n) => {
        const ordem = estado.encontradas.indexOf(n)
        const encontrada = ordem !== -1
        return (
          <motion.div
            key={palavra}
            className={`${styles.procurar} ${encontrada ? styles.procurada : ''}`}
            style={{ ...sitio(79, yDaPalavra(n)), '--cor': encontrada ? corDaPalavra(ordem) : undefined }}
            animate={{ scale: encontrada ? [1, 1.12, 1] : 1 }}
            transition={{ duration: 0.45 }}
          >
            <ImagemPalavra palavra={palavra} emoji={emoji} className={styles.imagemProcurar} />
            <span>{palavra}</span>
            {encontrada && <span className={styles.vistoPequeno}>✓</span>}
          </motion.div>
        )
      })}

      {estado.certo && <Visto x={79} y={palavras.length > 1 ? 56 : 52} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

/** A sopa de letras de cada nível (no Fácil e no Médio, só uma palavra). */
function DemoSopaDoNivel({ escalao, ...props }) {
  return <DemoNivel escalao={escalao === '7-8' ? '7-8' : '5-6'} {...props} />
}

/** O jogo do nível: as letras no Fácil, a sopa de letras no Médio e no Difícil. */
function DemoNivel({ escalao, aCorrer, aoAcabar }) {
  const props = { aCorrer, aoAcabar }
  if (escalao === '3-4') return <DemoLetra {...props} />
  if (escalao === '5-6') return <DemoSopa sopa={SOPA_MEDIO} passos={PASSOS_SOPA_MEDIO} {...props} />
  return <DemoSopa sopa={SOPA_DIFICIL} passos={PASSOS_SOPA_DIFICIL} {...props} />
}

// ---------- 3. A caixa das palavras ----------

/**
 * A caixa de madeira com o cartão do PATO e os lugares; fora, os cubos.
 * O dedo leva o P e o A, toca no T (que salta sozinho) e leva o O.
 * As ajudas mudam com o nível, como no jogo (ver NIVEIS_DA_CAIXA).
 */
function DemoCaixa({ escalao, aCorrer, aoAcabar }) {
  const passos = PASSOS_DA_CAIXA[escalao] ?? PASSOS_DA_CAIXA['3-4']
  const estado = usePassos(passos, aCorrer, aoAcabar)
  const nivel = NIVEIS_DA_CAIXA[escalao] ?? NIVEIS_DA_CAIXA['3-4']
  const { lugarDe, arrastadas, naMao, certo } = estado
  const ocupados = Object.values(lugarDe)

  return (
    <Cena>
      {/* A caixa: o monte dos cartões à esquerda e a ranhura com o cartão */}
      <div className={styles.caixa} />
      {[0, 1].map((n) => (
        <span key={n} className={styles.verso} style={{ ...sitio(15 + n * 0.8, 21 - n), '--n': n }} />
      ))}
      <span className={styles.ranhura} style={sitio(CAIXA.cartao[0], 26)} />
      <motion.div
        className={styles.cartaoCaixa}
        style={sitio(...CAIXA.cartao)}
        animate={{ scale: certo ? [1, 1.12, 1] : 1 }}
      >
        <ImagemPalavra palavra={CAIXA.palavra} emoji={CAIXA.emoji} className={styles.imagemCartao} />
        {(nivel.mostraPalavra || certo) && <span className={styles.palavraCartao}>{CAIXA.palavra}</span>}
      </motion.div>

      {/* Os lugares das letras (no Fácil, com a letra clarinha) */}
      {CAIXA.xDosLugares.map((x, i) => (
        <span key={i} className={styles.lugar} style={sitio(x, CAIXA.yDosLugares)}>
          {nivel.guias && !ocupados.includes(i) && <span className={styles.guia}>{CAIXA.palavra[i]}</span>}
        </span>
      ))}

      {/* Os cubos: lá fora, na mão do dedo (escondidos) ou no seu lugar */}
      {cubosDaCaixa(escalao).map(({ letra, x }) => {
        const lugar = lugarDe[letra]
        const dentro = lugar !== undefined
        // Os que o dedo levou aparecem logo no lugar; o tocado voa até lá
        const voar = { duration: arrastadas.includes(letra) ? 0 : 0.5, ease: 'easeInOut' }
        return (
          <motion.span
            key={letra}
            className={styles.cubo}
            initial={false}
            animate={{
              ...(dentro ? sitio(CAIXA.xDosLugares[lugar], CAIXA.yDosLugares) : sitio(x, CAIXA.yDosCubos)),
              opacity: naMao === letra || (arrastadas.includes(letra) && !dentro) ? 0 : 1,
              scale: certo && dentro ? [1, 1.2, 1] : 1,
            }}
            transition={{ left: voar, top: voar, opacity: { duration: 0.15 }, scale: { duration: 0.4 } }}
          >
            {letra}
          </motion.span>
        )
      })}

      {certo && <Visto x={86} y={14} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={desenharLevado} />
    </Cena>
  )
}

/** Os passos da caixa, um para cada nível (preparados uma vez só). */
const PASSOS_DA_CAIXA = {
  '3-4': passosDaCaixa('3-4'),
  '5-6': passosDaCaixa('5-6'),
  '7-8': passosDaCaixa('7-8'),
}

/** O painel de cada jogo (ver os tipos em Portugues.jsx). */
const DEMOS = { nivel: DemoNivel, letras: DemoFalhas, silabas: DemoSilabas, frases: DemoFrase, ordena: DemoOrdem, plural: DemoPlural, genero: DemoGenero, cruzadas: DemoCruzadas, sopa: DemoSopaDoNivel, caixa: DemoCaixa, inicio: DemoInicial, fim: DemoFim, rimas: DemoRima }

/** A largura do cartão (cqw), pelo número de painéis. */
const LARGURA = { 1: 48, 2: 76, 3: 90 }

/**
 * Ecrã com o objetivo do jogo, antes de começar: o jogo do nível e a caixa
 * das palavras lado a lado e, um de cada vez, o dedo mostra como se joga
 * (ver InstrucoesEmPaineis).
 * Props: escalao ('3-4', '5-6', '7-8') e aoComecar (função do botão);
 * tipos: os jogos que vão sair (ex.: ['silabas'] no nível 1 da Floresta do Panda).
 */
function Instrucoes({ escalao, aoComecar, tipos = ['nivel', 'caixa'] }) {
  // No Difícil, as sílabas, o plural e o género têm mais um painel: o 2.º desafio e as
  // variantes (menos no desafio final, onde já são muitos painéis)
  const aMais = escalao === '7-8' && tipos.length < 4 ? { silabas: [DemoFormar], plural: [DemoDesenhos], genero: [DemoDesenhosDoGenero] } : {}
  const demos = tipos.flatMap((tipo) => [DEMOS[tipo], ...(aMais[tipo] ?? [])])
  return (
    <InstrucoesEmPaineis
      titulo="Português!"
      demos={demos}
      escalao={escalao}
      aoComecar={aoComecar}
      largura={LARGURA[demos.length] ?? 90}
    />
  )
}

export default Instrucoes
