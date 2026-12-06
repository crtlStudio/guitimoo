import { Cena, Dedo, InstrucoesEmPaineis, Visto } from '../../../../comum/componentes/demonstracao/Demonstracao'
import { usePassos } from '../../../../comum/componentes/demonstracao/usePassos'
import { imagemDaFigura } from './JogoPuzzle'
import { Contorno, DesenhoDaParte, caixaNoTabuleiro, tamanhoDaCaixa } from './Parte'
import { comForma } from './regras/forma'
import { partesDoNivel } from './regras/puzzle'
import styles from './Instrucoes.module.css'
import estilosDoJogo from './JogoPuzzle.module.css'

// A demonstração (em cqw da cena, 100 × 63): o leão já quase feito; falta a
// última parte, que está solta à direita. O dedo leva-a para o seu lugar.
const FIGURA = { id: 'leao', tipo: 'animal' }
const TABULEIRO = { largura: 24, altura: 31.2 }
const CANTO = { x: 38, y: 12 } // o canto do tabuleiro na cena
const SOLTA = { x: 80, y: 40 } // o centro da parte solta

/** Os encaixes da demonstração: sempre os mesmos (não é preciso sortear). */
function sempreIgual() {
  const valores = [0.2, 0.7, 0.4, 0.9, 0.1, 0.6, 0.3]
  let i = 0
  return () => valores[i++ % valores.length]
}

/** O centro (em cqw da cena) do lugar de uma parte. */
const centroDoLugar = (parte) => [
  CANTO.x + (parte.x + parte.l / 2) * TABULEIRO.largura,
  CANTO.y + (parte.y + parte.a / 2) * TABULEIRO.altura,
]

/** Os passos: o dedo vai à parte, agarra-a, leva-a ao lugar e larga. */
function passosDe(parte) {
  return [
    { ms: 700, dedo: null, colocada: false, levada: false, certo: false },
    { ms: 900, dedo: [SOLTA.x, SOLTA.y] },
    { ms: 400, toca: 1, levada: true, leva: parte.id },
    { ms: 1100, dedo: centroDoLugar(parte) },
    { ms: 400, leva: null, colocada: true, certo: true },
    { ms: 1800, dedo: null },
  ]
}

const PASSOS = Object.fromEntries(
  ['3-4', '5-6', '7-8'].map((escalao) => {
    const partes = comForma(partesDoNivel(escalao), sempreIgual())
    return [escalao, { partes, passos: passosDe(partes.at(-1)) }]
  }),
)

/** Uma parte com o seu desenho e forma de peça. */
function Parte({ parte, id, className, style }) {
  return (
    <span className={`${styles.parte} ${className}`} style={style}>
      <DesenhoDaParte id={id} url={imagemDaFigura(FIGURA)} parte={parte} tabuleiro={TABULEIRO} />
    </span>
  )
}

function DemoPuzzle({ escalao, aCorrer, aoAcabar }) {
  const { partes, passos } = PASSOS[escalao] ?? PASSOS['3-4']
  const estado = usePassos(passos, aCorrer, aoAcabar)
  const ultima = partes.at(-1)

  return (
    <Cena>
      <span className={styles.modelo}>
        <img src={imagemDaFigura(FIGURA)} alt="" />
      </span>
      <span
        className={styles.tabuleiro}
        style={{ left: `${CANTO.x}cqw`, top: `${CANTO.y}cqw`, width: `${TABULEIRO.largura}cqw`, height: `${TABULEIRO.altura}cqw` }}
      >
        {partes.map((parte) =>
          parte !== ultima || estado.colocada ? (
            <Parte key={parte.id} id={`demo-${escalao}-${parte.id}`} parte={parte} style={caixaNoTabuleiro(parte, TABULEIRO)} />
          ) : (
            <span key={parte.id} className={styles.parte} style={caixaNoTabuleiro(parte, TABULEIRO)}>
              <Contorno parte={parte} className={estilosDoJogo.contornoVazio} />
            </span>
          ),
        )}
      </span>
      {!estado.levada && (
        <Parte
          id={`demo-solta-${escalao}`}
          parte={ultima}
          className={styles.solta}
          style={{ left: `${SOLTA.x}cqw`, top: `${SOLTA.y}cqw`, ...tamanhoDaCaixa(ultima, TABULEIRO) }}
        />
      )}
      {estado.certo && <Visto x={86} y={14} />}
      <Dedo
        estado={estado}
        tamanho={13}
        desenharLevado={() => (
          <Parte id={`demo-levada-${escalao}`} parte={ultima} className={styles.levada} style={tamanhoDaCaixa(ultima, TABULEIRO)} />
        )}
      />
    </Cena>
  )
}

/** O objetivo do Puzzle, antes de começar (só desenhos). */
function Instrucoes({ escalao, aoComecar }) {
  return <InstrucoesEmPaineis titulo="Puzzle!" demos={[DemoPuzzle]} escalao={escalao} aoComecar={aoComecar} largura={50} />
}

export default Instrucoes
