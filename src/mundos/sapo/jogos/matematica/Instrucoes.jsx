import { DndContext } from '@dnd-kit/core'
import { motion } from 'motion/react'
import { Cena, Dedo, InstrucoesEmPaineis, Visto } from '../../../../comum/componentes/demonstracao/Demonstracao'
import { usePassos } from '../../../../comum/componentes/demonstracao/usePassos'
import { TIPOS } from '../../../../comum/sorteio/rodizio'
import { DESCIDA_POR_CUBINHO } from './regras/balanca'
import Balanca from './Balanca'
import { imagemDaPalavra } from '../../../../comum/componentes/imagensDasPalavras'
import fundoDaIlha from '../../imagens/fundo_mundo.webp'
import { DesenhoCubinho } from './Cubinho'
import { imagemDaZona } from './imagensDosQuadros'
import { estiloDaPeca, margemDaPeca } from './regras/puzzle'
import {
  CARTAO,
  CASINHA,
  CHAO_34,
  CHAO_CONTAS,
  CONTAS,
  LOGICA,
  ENCONTRAR,
  JUNTAR,
  LIGAR,
  ORDENAR,
  PUZZLE,
  PASSOS_34,
  PASSOS_CARTAO,
  PASSOS_CASINHA,
  PASSOS_CONTAS,
  PASSOS_LOGICA,
  PASSOS_ENCONTRAR,
  PASSOS_JUNTAR,
  PASSOS_LIGAR,
  PASSOS_ORDENAR,
  PASSOS_PUZZLE,
  PASSOS_QUANTIDADES,
  QUANTIDADES,
} from './passosDasInstrucoes'
import styles from './Instrucoes.module.css'
import legos from './JogoJuntar.module.css'

/** O que o dedo leva na Matemática: um cubinho (cor) ou um cartão (número). */
function desenharLevado(leva) {
  if (typeof leva === 'number') return <span className={`${styles.levado} ${styles.cartaoNumero}`}>{leva}</span>
  return <DesenhoCubinho cor={leva} className={styles.levado} />
}

// ---------- 1. Balança ----------

/**
 * A balança a sério do jogo, em ponto pequeno. Dentro do "mundo", as medidas
 * são as do jogo (1cqw = 1% do mundo), por isso os pontos de medidas.js servem.
 * - 3–4: o 3 no prato direito; o dedo põe 3 cubinhos verdes
 * - 5–6 e 7–8: a conta 2 + 1, cubinhos com as cores, o ✓ e o número
 */
function DemoBalanca({ escalao, aCorrer, aoAcabar }) {
  const contas = escalao !== '3-4'
  const estado = usePassos(contas ? PASSOS_CONTAS : PASSOS_34, aCorrer, aoAcabar)
  const chao = contas ? CHAO_CONTAS : CHAO_34
  const direita = contas ? estado.direita : 3

  return (
    <Cena>
      <div className={styles.mundo}>
        <DndContext>
          <Balanca
            pratos={{ esquerda: estado.prato.map((cor, i) => ({ id: `p${i}`, cor })) }}
            numeroDireita={direita}
            pintas={!contas}
            bloqueada
            festejar={estado.certo}
            porCubinho={DESCIDA_POR_CUBINHO[escalao]}
          />
        </DndContext>

        {/* Os cubinhos no chão */}
        {chao.map(({ id, cor, x, y }) => (
          <motion.span
            key={id}
            className={styles.noChao}
            style={{ left: `${x}cqw`, top: `${y}cqw` }}
            animate={{ opacity: estado.chao.includes(id) ? 1 : 0, scale: estado.chao.includes(id) ? 1 : 0.5 }}
          >
            <DesenhoCubinho cor={cor} className={styles.cuboDoMundo} />
          </motion.span>
        ))}

        {contas && <LinhaDaConta estado={estado} />}
        {estado.certo && <Visto x={50} y={16} />}
        <Dedo estado={estado} tamanho={9} desenharLevado={desenharLevado} />
      </div>
    </Cena>
  )
}

/** Nas contas: o cartão "2 + 1 = ?", o ✓ e (depois) os números para escolher. */
function LinhaDaConta({ estado }) {
  const sitio = ([x, y]) => ({ left: `${x}cqw`, top: `${y}cqw` })
  return (
    <>
      <span
        className={styles.contaMundo}
        style={{ ...sitio([CONTAS.cartao.de, CONTAS.cartao.y]), width: `${CONTAS.cartao.ate - CONTAS.cartao.de}cqw` }}
      />
      {CONTAS.partes.map(({ texto, cor, x }) => (
        <span key={x} className={`${styles.parteDaConta} ${cor ? styles[cor] : ''}`} style={sitio([x, CONTAS.cartao.y])}>
          {cor === 'resultado' && estado.fase === 'certo' ? 3 : texto}
        </span>
      ))}
      {estado.fase === 'montar' && (
        <span className={styles.jaEstaMundo} style={sitio(CONTAS.jaEsta)}>
          ✓
        </span>
      )}
      {estado.fase !== 'montar' &&
        CONTAS.opcoes.map(({ numero, x, y }) => (
          <motion.span
            key={numero}
            className={styles.opcaoMundo}
            style={sitio([x, y])}
            initial={{ scale: 0 }}
            animate={{ scale: 1, opacity: estado.fase === 'certo' && numero === 3 ? 0 : 1 }}
          >
            {numero}
          </motion.span>
        ))}
    </>
  )
}

// ---------- 2. Lógica ----------

/**
 * Nas Sequências, a mesma demonstração com desenhos em vez de cubinhos:
 * cada cor da demonstração passa a ser um ícone (azul → bola, verde → foguetão).
 */
const ICONE_DA_COR = { azul: 'bola_futebol', verde: 'foguetao', laranja: 'dado' }

/** Uma peça da demonstração: o cubinho da cor, ou (com `icones`) o desenho dessa cor. */
function PecaDaDemo({ cor, icones, className }) {
  if (!icones) return <DesenhoCubinho cor={cor} className={className} />
  return <img className={`${className} ${styles.iconeDaCena}`} src={imagemDaPalavra(ICONE_DA_COR[cor])} alt="" draggable="false" />
}

/** As Sequências: a demonstração da lógica, com desenhos (bola, foguetão, dado). */
function DemoSequencias(props) {
  return <DemoLogica {...props} icones />
}

function DemoLogica({ aCorrer, aoAcabar, icones = false }) {
  const estado = usePassos(PASSOS_LOGICA, aCorrer, aoAcabar)
  const ultimo = LOGICA.fila.length - 1
  // O que o dedo leva: o cubinho ou, com ícones, o desenho
  const levado = (leva) =>
    icones && typeof leva === 'string' ? <PecaDaDemo cor={leva} icones className={styles.levado} /> : desenharLevado(leva)

  return (
    <Cena>
      <span className={styles.prateleira} style={{ top: `${LOGICA.yDaFila + 7}cqw` }} />
      {LOGICA.fila.map((cor, i) => (
        <span
          key={i}
          className={`${styles.lugar} ${i === ultimo && !estado.cheio ? styles.buraco : ''}`}
          style={{ left: `${LOGICA.xDaFila[i]}cqw`, top: `${LOGICA.yDaFila}cqw` }}
        >
          {cor && <PecaDaDemo cor={cor} icones={icones} className={styles.cuboDaCena} />}
          {i === ultimo &&
            (estado.cheio ? (
              <motion.span initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.25, 1] }}>
                <PecaDaDemo cor="azul" icones={icones} className={styles.cuboDaCena} />
              </motion.span>
            ) : (
              <span className={styles.interrogacao}>?</span>
            ))}
        </span>
      ))}

      {LOGICA.opcoes.map(({ cor, x }) => (
        <motion.span
          key={cor}
          className={styles.lugar}
          style={{ left: `${x}cqw`, top: `${LOGICA.yDasOpcoes}cqw` }}
          animate={{ opacity: cor === 'azul' && estado.apanhado ? 0 : 1 }}
        >
          <PecaDaDemo cor={cor} icones={icones} className={styles.cuboDaCena} />
        </motion.span>
      ))}

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={levado} />
    </Cena>
  )
}

// ---------- Ordenar os números (nível 2 da Ilha) ----------

/** As cores do aro das fichas (como no jogo). */
const CORES_DAS_FICHAS = ['#e86fb0', '#4a90e2', '#3fa34d', '#f08b3e', '#9b6ad6']

/** Uma fila do tabuleiro de madeira com o 1 já posto; o dedo toca no 2, no 3 e no 4, e cada um voa para a sua casa. */
function DemoOrdenar({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_ORDENAR, aCorrer, aoAcabar)
  const postos = estado.postos ?? 1
  const sitio = (x, y) => ({ left: `${x}cqw`, top: `${y}cqw` })
  const ficha = (numero) => (
    <motion.span
      layoutId={`demo-ordenar-${numero}`}
      className={styles.fichaDaDemo}
      style={{ '--aro': CORES_DAS_FICHAS[numero - 1] }}
    >
      {numero}
    </motion.span>
  )

  return (
    <Cena>
      {/* O tabuleiro: 5 casas, claras e escuras */}
      <span className={styles.tabuleiroDaDemo} style={sitio(50, ORDENAR.yDasCasas)} />
      {ORDENAR.xDasCasas.map((x, i) => (
        <span
          key={i}
          className={`${styles.casaDaDemo} ${i % 2 ? styles.casaEscura : ''}`}
          style={sitio(x, ORDENAR.yDasCasas)}
        >
          {i < postos && ficha(i + 1)}
        </span>
      ))}

      {/* As fichas baralhadas */}
      {ORDENAR.fichas.map(({ numero, x }) => (
        <span key={numero} className={styles.lugarDaFicha} style={sitio(x, ORDENAR.yDasFichas)}>
          {numero > postos && ficha(numero)}
        </span>
      ))}

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- O Puzzle (nível 2 da Ilha) ----------

/** O tabuleiro de 4 peças (a casa da ilha); o dedo põe a peça de cima à esquerda no seu lugar. */
function DemoPuzzle({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_PUZZLE, aCorrer, aoAcabar)
  const { puzzle, tabuleiro, soltas, escalaSolta } = PUZZLE
  const altura = (tabuleiro.largura * 9) / 16
  const peca = (id, escala = 1) => estiloDaPeca(puzzle, puzzle.pecas[id], tabuleiro.largura, fundoDaIlha, escala)
  // O que o dedo leva: a peça de cima à esquerda
  const levado = (leva) =>
    leva === 'peca' ? <span className={`${styles.levado} ${styles.pecaDaDemo}`} style={peca(0, escalaSolta)} /> : desenharLevado(leva)

  return (
    <Cena>
      {/* O tabuleiro: a imagem clarinha e a peça já posta */}
      <span
        className={styles.puzzleDaDemo}
        style={{ left: `${tabuleiro.x}cqw`, top: `${tabuleiro.y}cqw`, width: `${tabuleiro.largura}cqw`, height: `${altura}cqw` }}
      >
        <span
          className={styles.guiaDaDemo}
          style={{
            backgroundImage: `url(${fundoDaIlha})`,
            backgroundSize: `${(100 * 100) / puzzle.zona.largura}% auto`,
            backgroundPosition: `${(puzzle.zona.x / (100 - puzzle.zona.largura)) * 100}% ${(puzzle.zona.y / (100 - puzzle.zona.largura)) * 100}%`,
          }}
        />
        {estado.posta && (
          <motion.span
            className={`${styles.pecaDaDemo} ${styles.pecaPosta}`}
            style={{
              ...peca(0),
              left: `${0.8 - margemDaPeca(puzzle, puzzle.pecas[0], tabuleiro.largura)}cqw`,
              top: `${0.8 - margemDaPeca(puzzle, puzzle.pecas[0], tabuleiro.largura)}cqw`,
            }}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
          />
        )}
      </span>

      {/* As peças soltas, à direita */}
      {soltas.map(({ id, x, y }) => (
        <motion.span
          key={id}
          className={`${styles.pecaDaDemo} ${styles.pecaSoltaDaDemo}`}
          style={{ ...peca(id, escalaSolta), left: `${x}cqw`, top: `${y}cqw` }}
          animate={{ opacity: id === 0 && estado.apanhado ? 0 : 1 }}
        />
      ))}

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={levado} />
    </Cena>
  )
}

// ---------- Encontra os números (nível 3 da Ilha) ----------

/** Um quadro de 6 pedaços, com o 3 escondido por trás, a espreitar nos cortes; o dedo toca no 3. */
function DemoEncontrar({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_ENCONTRAR, aCorrer, aoAcabar)
  const { zona, quadro, pedaco: tamanho, colunas, linhas, escondido, ficha } = ENCONTRAR
  const imagemLargura = (quadro.largura * 100) / zona.largura
  const imagemAltura = (imagemLargura * 9) / 16

  return (
    <Cena>
      {/* O 3, por trás dos pedaços (quando é encontrado, salta para a frente) */}
      <motion.span
        className={`${styles.numeroEscondido} ${estado.achado ? styles.numeroAchado : ''}`}
        style={{ left: `${escondido.x}cqw`, top: `${escondido.y}cqw`, fontSize: `${escondido.tamanho}cqw` }}
        animate={{ rotate: estado.achado ? 0 : -12, scale: estado.achado ? [1, 1.5, 1.25] : 1 }}
      >
        {escondido.numero}
      </motion.span>

      {Array.from({ length: colunas * linhas }, (_, i) => {
        const x = (i % colunas) * (tamanho.largura + quadro.corte)
        const y = Math.floor(i / colunas) * (tamanho.altura + quadro.corte)
        return (
          <span
            key={i}
            className={styles.pedacoDaDemo}
            style={{
              left: `${quadro.x + x}cqw`,
              top: `${quadro.y + y}cqw`,
              width: `${tamanho.largura}cqw`,
              height: `${tamanho.altura}cqw`,
              backgroundImage: `url("${imagemDaZona(zona)}")`,
              backgroundSize: `${imagemLargura}cqw ${imagemAltura}cqw`,
              backgroundPosition: `${-((zona.x / 100) * imagemLargura + x)}cqw ${-((zona.y / 100) * imagemAltura + y)}cqw`,
            }}
          />
        )
      })}

      {/* O número a encontrar, à direita */}
      <span className={`${styles.fichaEncontrar} ${estado.achado ? styles.fichaEncontrada : ''}`} style={{ left: `${ficha.x}cqw`, top: `${ficha.y}cqw` }}>
        {escondido.numero}
      </span>

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Liga as colunas (nível 4 da Ilha) ----------

/** Um quadrado da demonstração: o número, ou os desenhos. */
function QuadradoDeLigar({ quadrado }) {
  if (quadrado.numero) return <span className={styles.numeroDeLigar}>{quadrado.numero}</span>
  return (
    <span className={styles.desenhosDeLigar}>
      {Array.from({ length: quadrado.quantos }, (_, i) => (
        <img key={i} src={imagemDaPalavra(quadrado.desenho)} alt="" draggable="false" />
      ))}
    </span>
  )
}

/** Duas colunas: o dedo liga o 3 às 3 flores e as 2 maçãs ao 2 (a linha vai atrás do dedo). */
function DemoLigar({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_LIGAR, aCorrer, aoAcabar)
  const { coluna, quadrado, linhas } = LIGAR
  const ponta = estado.dedo ?? estado.ultimoDedo
  const CORES = ['#3fa34d', '#4a90e2']

  return (
    <Cena>
      {['esquerda', 'direita'].map((lado) =>
        LIGAR[lado].map((q, i) => (
          <span
            key={`${lado}-${i}`}
            className={styles.quadradoDeLigar}
            style={{ left: `${coluna[lado]}cqw`, top: `${quadrado.y[i]}cqw`, width: `${coluna.largura}cqw`, height: `${quadrado.altura}cqw` }}
          >
            <QuadradoDeLigar quadrado={q} />
          </span>
        )),
      )}

      <svg className={styles.linhasDaCasinha} viewBox="0 0 100 63" aria-hidden="true">
        {linhas.slice(0, estado.ligadas).map(({ de, para }, i) => (
          <line key={i} x1={de[0]} y1={de[1]} x2={para[0]} y2={para[1]} stroke={CORES[i]} strokeWidth="1.1" strokeLinecap="round" />
        ))}
        {estado.puxa != null && ponta && (
          <motion.line
            key={`puxa-${estado.puxa}`}
            x1={linhas[estado.puxa].de[0]}
            y1={linhas[estado.puxa].de[1]}
            initial={{ x2: linhas[estado.puxa].de[0], y2: linhas[estado.puxa].de[1] }}
            animate={{ x2: ponta[0], y2: ponta[1] - 2 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            stroke="#f5a623"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeDasharray="2 1.4"
          />
        )}
      </svg>

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- Junta as peças (nível 4 da Ilha) ----------

/** Uma peça de lego do Junta as peças (o mesmo tijolo do jogo, em ponto pequeno). */
function PecaDeJuntar({ cor, junta, style, animate, children }) {
  const { largura, altura, pinos } = JUNTAR.peca
  return (
    <motion.span
      className={`${legos.peca} ${junta ? legos.junta : ''}`}
      style={{ width: `${largura}cqw`, height: `${altura}cqw`, '--cor': cor, ...style }}
      animate={animate}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <span className={legos.pinos} style={{ height: `${pinos}cqw`, top: `${-pinos}cqw` }}>
        {[0, 1, 2, 3].map((p) => (
          <span key={p} className={legos.pino} />
        ))}
      </span>
      <span className={legos.etiqueta}>{children}</span>
    </motion.span>
  )
}

/** Peças de lego soltas: o dedo agarra o 3 e leva-o para cima das 3 flores, onde encaixa. */
function DemoJuntar({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_JUNTAR, aCorrer, aoAcabar)
  const { peca, flores, tres, cinco, encaixe } = JUNTAR
  const dedo = estado.dedo ?? estado.ultimoDedo
  // Onde está o 3: no sítio dele, no dedo (a ser levado) ou encaixado nas flores
  const sitioDoTres = estado.junto ? encaixe : estado.leva && dedo ? { x: dedo[0] - peca.largura / 2, y: dedo[1] - 2 - peca.altura / 2 } : tres
  const sitio = ({ x, y }) => ({ left: `${x}cqw`, top: `${y}cqw` })

  return (
    <Cena>
      <PecaDeJuntar cor={flores.cor} junta={estado.junto} style={sitio(flores)}>
        <span className={styles.desenhosDeJuntar}>
          {Array.from({ length: flores.quantos }, (_, i) => (
            <img key={i} src={imagemDaPalavra(flores.desenho)} alt="" draggable="false" />
          ))}
        </span>
      </PecaDeJuntar>
      <PecaDeJuntar cor={cinco.cor} style={sitio(cinco)}>
        <span className={styles.numeroDeLigar}>{cinco.numero}</span>
      </PecaDeJuntar>
      <PecaDeJuntar cor={tres.cor} junta={estado.junto} style={{ ...sitio(tres), zIndex: 1 }} animate={sitio(sitioDoTres)}>
        <span className={styles.numeroDeLigar}>{tres.numero}</span>
      </PecaDeJuntar>

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} />
    </Cena>
  )
}

// ---------- 3. Quantidades ----------

function DemoQuantidades({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_QUANTIDADES, aCorrer, aoAcabar)
  const { y, caixaDoNumero } = QUANTIDADES
  const sitio = (x, yy) => ({ left: `${x}cqw`, top: `${yy}cqw` })

  return (
    <Cena>
      {/* 1.ª linha: 3 cubinhos ➜ número */}
      <span className={`${styles.caixa} ${styles.caixaLarga}`} style={sitio(24, y[0])}>
        {[0, 1, 2].map((i) => (
          <DesenhoCubinho key={i} cor="laranja" className={styles.cuboPequeno} />
        ))}
      </span>
      <span className={styles.seta} style={sitio(48, y[0])}>
        ➜
      </span>
      <span className={styles.caixa} style={sitio(caixaDoNumero, y[0])}>
        {estado.linha1 ? (
          <motion.span className={styles.numeroCaixa} initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.25, 1] }}>
            3
          </motion.span>
        ) : (
          <span className={styles.interrogacao}>?</span>
        )}
      </span>

      {/* 2.ª linha: número ➜ cubinhos (mais clara até a 1.ª estar feita) */}
      <motion.span className={styles.linha2} animate={{ opacity: estado.linha1 ? 1 : 0.35 }}>
        <span className={`${styles.caixa} ${styles.caixaLarga}`} style={sitio(24, y[1])}>
          <span className={`${styles.numeroCaixa} ${styles.azul}`}>2</span>
        </span>
        <span className={styles.seta} style={sitio(48, y[1])}>
          ➜
        </span>
        <span className={styles.caixa} style={sitio(caixaDoNumero, y[1])}>
          {estado.naCaixa === 0 && <span className={styles.interrogacao}>?</span>}
          {Array.from({ length: estado.naCaixa }, (_, i) => (
            <motion.span key={i} initial={{ y: '-3cqw', scale: 0.6 }} animate={{ y: 0, scale: 1 }}>
              <DesenhoCubinho cor="azul" className={styles.cuboPequeno} />
            </motion.span>
          ))}
        </span>
      </motion.span>

      {/* Em baixo: primeiro os cartões dos números, depois o monte de cubinhos */}
      {!estado.linha1 &&
        QUANTIDADES.cartoes.map(({ numero, x }) => (
          <motion.span
            key={numero}
            className={`${styles.cartaoNumero} ${styles.noFundo}`}
            style={sitio(x, QUANTIDADES.yDeBaixo)}
            animate={{ opacity: numero === 3 && estado.cartaoLevado ? 0 : 1 }}
          >
            {numero}
          </motion.span>
        ))}
      {estado.linha1 && !estado.certo && (
        <motion.span
          className={styles.lugar}
          style={sitio(QUANTIDADES.monte, QUANTIDADES.yDeBaixo)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <DesenhoCubinho cor="azul" className={styles.cuboDaCena} />
        </motion.span>
      )}

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={desenharLevado} />
    </Cena>
  )
}

// ---------- 4. Cartão das contas (só na Ilha do Sapo) ----------

/** O cartão "2 + 1 = __": o dedo olha para a conta, toca no 3 e o 3 vai para o vazio. */
function DemoCartao({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_CARTAO, aCorrer, aoAcabar)

  return (
    <Cena>
      <span className={`${styles.caixa} ${styles.cartaoDaConta}`} style={{ left: '50cqw', top: `${CARTAO.y}cqw` }}>
        <span className={styles.azul}>2</span>
        <span>+</span>
        <span className={styles.verde}>1</span>
        <span>=</span>
        <span className={`${styles.vazioDoCartao} ${estado.escolhido ? styles.vazioCerto : ''}`}>
          {estado.escolhido && (
            <motion.span className={styles.resultado} initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.25, 1] }}>
              3
            </motion.span>
          )}
        </span>
      </span>

      {CARTAO.opcoes.map(({ numero, x }) => (
        <motion.span
          key={numero}
          className={`${styles.cartaoNumero} ${styles.noFundo}`}
          style={{ left: `${x}cqw`, top: `${CARTAO.yDasOpcoes}cqw` }}
          animate={{ opacity: numero === 3 && estado.escolhido ? 0 : 1 }}
        >
          {numero}
        </motion.span>
      ))}

      {estado.certo && <Visto x={90} y={6} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={desenharLevado} />
    </Cena>
  )
}

// ---------- 5. Casinha dos números (só na Ilha do Sapo) ----------

/** A casinha 10 = 6 + __: o dedo olha para o 10 e para o 6, toca no 4 e o 4 vai para o vazio. */
function DemoCasinha({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS_CASINHA, aCorrer, aoAcabar)
  const { todo, esquerda, direita } = CASINHA

  return (
    <Cena>
      {/* As linhas do todo até cada parte */}
      <svg className={styles.linhasDaCasinha} viewBox="0 0 100 63" aria-hidden="true">
        {[esquerda, direita].map((parte, i) => (
          <line
            key={i}
            x1={todo.x}
            y1={todo.y}
            x2={parte.x}
            y2={parte.y}
            stroke={estado.certo ? '#3fa34d' : '#a8692a'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <span className={`${styles.circuloDaCasinha} ${styles.resultado}`} style={{ left: `${todo.x}cqw`, top: `${todo.y}cqw` }}>
        {todo.numero}
      </span>
      <span className={`${styles.circuloDaCasinha} ${styles.azul}`} style={{ left: `${esquerda.x}cqw`, top: `${esquerda.y}cqw` }}>
        {esquerda.numero}
      </span>
      <span className={styles.maisDaCasinha} style={{ left: '50cqw', top: `${esquerda.y}cqw` }}>
        +
      </span>
      <span
        className={`${styles.circuloDaCasinha} ${styles.circuloVazio} ${estado.escolhido ? styles.vazioCerto : ''}`}
        style={{ left: `${direita.x}cqw`, top: `${direita.y}cqw` }}
      >
        {estado.escolhido && (
          <motion.span className={styles.verde} initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.25, 1] }}>
            4
          </motion.span>
        )}
      </span>

      {CASINHA.opcoes.map(({ numero, x }) => (
        <motion.span
          key={numero}
          className={`${styles.cartaoNumero} ${styles.noFundo}`}
          style={{ left: `${x}cqw`, top: `${CASINHA.yDasOpcoes}cqw` }}
          animate={{ opacity: numero === 4 && estado.escolhido ? 0 : 1 }}
        >
          {numero}
        </motion.span>
      ))}

      {estado.certo && <Visto x={90} y={8} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={desenharLevado} />
    </Cena>
  )
}

/** O painel de cada jogo, pelo nome do rodizio.js (e o 'cartao' e a 'casinha', só da Ilha do Sapo). */
const DEMOS = {
  balanca: DemoBalanca,
  logica: DemoLogica,
  sequencias: DemoSequencias, // como a lógica, mas com desenhos (bola, foguetão...)
  quantidades: DemoQuantidades,
  ordenar: DemoOrdenar,
  puzzle: DemoPuzzle,
  encontrar: DemoEncontrar,
  ligar: DemoLigar,
  juntar: DemoJuntar,
  // As variantes (níveis da Ilha) mostram o mesmo que o jogo de que vêm
  sequenciasIcones: DemoSequencias,
  ligarQuantidades: DemoLigar,
  juntarContas: DemoJuntar,
  cartao: DemoCartao,
  casinha: DemoCasinha,
}

/** A largura do cartão (cqw), pelo número de painéis: com menos, fica mais estreito. */
const LARGURA = { 1: 48, 2: 76, 3: 90 }

/**
 * Ecrã com o objetivo do jogo, antes de começar: os jogos lado a lado e,
 * um de cada vez, o dedo mostra como se joga (ver InstrucoesEmPaineis).
 * Props: escalao ('3-4', '5-6', '7-8'), aoComecar (função do botão) e
 * tipos: os jogos que vão sair (ex.: ['balanca'] no nível 1 da Ilha do Sapo).
 */
function Instrucoes({ escalao, aoComecar, tipos = TIPOS }) {
  return (
    <InstrucoesEmPaineis
      titulo="Matemática e Lógica!"
      demos={tipos.map((tipo) => DEMOS[tipo])}
      escalao={escalao}
      aoComecar={aoComecar}
      largura={LARGURA[tipos.length] ?? 90}
    />
  )
}

export default Instrucoes
