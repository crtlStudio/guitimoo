import { Cena, Dedo, InstrucoesEmPaineis, Visto } from '../../../../comum/componentes/demonstracao/Demonstracao'
import { usePassos } from '../../../../comum/componentes/demonstracao/usePassos'
import { CORES, Cartao, Casinha } from './JogoRevestimento'
import styles from './Instrucoes.module.css'

// A demonstração (em cqw da cena, 100 × 63): duas casinhas (Pelo e Penas). O
// cão já está no Pelo; o dedo leva o pato para a janela das Penas.
const LARGURA = 40 // de cada casinha (as de 2 janelas)
const CASINHAS = { y: 28, pelo: 28, penas: 72 } // o topo e o centro de cada uma
const PATO = { x: 50, y: 13 } // o centro do cartão solto, em cima
const JANELA = { x: 63.4, y: 48.8 } // o centro da 1.ª janela das Penas
const cor = (id) => (id === 'pato' ? CORES[1] : CORES[0])

const PASSOS = [
  { ms: 700, dedo: null, posto: false, certo: false },
  { ms: 900, dedo: [PATO.x, PATO.y + 3] },
  { ms: 400, toca: 1, leva: 'pato' },
  { ms: 1100, dedo: [JANELA.x, JANELA.y] },
  { ms: 400, leva: null, posto: true, certo: true },
  { ms: 1800, dedo: null },
]

function DemoRevestimento({ aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS, aCorrer, aoAcabar)
  return (
    <Cena>
      {!estado.leva && !estado.posto && (
        <span className={styles.solto} style={{ left: `${PATO.x}cqw`, top: `${PATO.y}cqw` }}>
          <Cartao id="pato" cor={cor('pato')} />
        </span>
      )}
      <span className={styles.casinha} style={{ left: `${CASINHAS.pelo}cqw`, top: `${CASINHAS.y}cqw` }}>
        <Casinha nome="Pelo" janelas={2} largura={LARGURA} telhado="verde" animais={['cao']} />
      </span>
      <span className={styles.casinha} style={{ left: `${CASINHAS.penas}cqw`, top: `${CASINHAS.y}cqw` }}>
        <Casinha nome="Penas" janelas={2} largura={LARGURA} telhado="azul" animais={estado.posto ? ['pato'] : []} />
      </span>
      {estado.certo && <Visto x={88} y={10} />}
      <Dedo
        estado={estado}
        tamanho={13}
        desenharLevado={() => (
          <span className={styles.levado}>
            <Cartao id="pato" cor={cor('pato')} />
          </span>
        )}
      />
    </Cena>
  )
}

/** O objetivo do "Qual é a minha família?", antes de começar (só desenhos). */
function Instrucoes({ escalao, aoComecar }) {
  return <InstrucoesEmPaineis titulo="Qual é a minha família?" demos={[DemoRevestimento]} escalao={escalao} aoComecar={aoComecar} largura={50} />
}

export default Instrucoes
