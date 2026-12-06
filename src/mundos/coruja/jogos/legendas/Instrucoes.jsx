import { Cena, Dedo, InstrucoesEmPaineis, Visto } from '../../../../comum/componentes/demonstracao/Demonstracao'
import { usePassos } from '../../../../comum/componentes/demonstracao/usePassos'
import { Palavra, Setas, imagemDoDesenho } from './JogoLegendas'
import { DESENHOS } from './regras/legendas'
import styles from './Instrucoes.module.css'

// A demonstração (em cqw da cena, 100 × 63): a casa com 3 setas. O telhado e
// a porta já estão legendados; o dedo leva a palavra "janela" para o seu espaço.
const DESENHO = { x: 35, y: 16, tamanho: 30 }
const LEGENDA = { largura: 24, altura: 8 }
const CASA = DESENHOS.find((d) => d.id === 'casa')
const PALAVRA = { x: 50, y: 8 } // o centro da palavra solta, em cima

/** As 3 legendas da casa na cena: a janela à esquerda; o telhado e a porta à direita. */
const LEGENDAS = CASA.partes.slice(0, 3).map((parte) => {
  const ponto = { x: DESENHO.x + (parte.x / 100) * DESENHO.tamanho, y: DESENHO.y + (parte.y / 100) * DESENHO.tamanho }
  const lado = parte.x < 50 ? 'esquerda' : 'direita'
  return {
    palavra: parte.palavra,
    ponto,
    lado,
    x: lado === 'esquerda' ? 3 : 100 - 3 - LEGENDA.largura,
    y: ponto.y - LEGENDA.altura / 2,
  }
})
const JANELA = LEGENDAS.find((l) => l.palavra === 'janela')

const PASSOS = {
  passos: [
    { ms: 700, dedo: null, posta: false, levada: false, certo: false },
    { ms: 900, dedo: [PALAVRA.x, PALAVRA.y + 2] },
    { ms: 400, toca: 1, levada: true, leva: 'janela' },
    { ms: 1100, dedo: [JANELA.x + LEGENDA.largura / 2, JANELA.y + LEGENDA.altura / 2] },
    { ms: 400, leva: null, posta: true, certo: true },
    { ms: 1800, dedo: null },
  ],
}

function DemoLegendas({ escalao, aCorrer, aoAcabar }) {
  const estado = usePassos(PASSOS.passos, aCorrer, aoAcabar)
  const inicialVermelha = escalao === '3-4'
  const cartao = (palavra) => (
    <span className={styles.palavra}>
      <Palavra palavra={palavra} inicialVermelha={inicialVermelha} />
    </span>
  )

  return (
    <Cena>
      <img
        className={styles.desenho}
        src={imagemDoDesenho('casa')}
        alt=""
        style={{ left: `${DESENHO.x}cqw`, top: `${DESENHO.y}cqw`, width: `${DESENHO.tamanho}cqw`, height: `${DESENHO.tamanho}cqw` }}
      />
      <Setas legendas={LEGENDAS} largura={100} altura={63} tamanhoDaLegenda={LEGENDA} />
      {LEGENDAS.map((l) => {
        const cheia = l !== JANELA || estado.posta
        return (
          <span
            key={l.palavra}
            className={`${styles.espaco} ${cheia ? styles.espacoCerto : ''}`}
            style={{ left: `${l.x}cqw`, top: `${l.y}cqw`, width: `${LEGENDA.largura}cqw`, height: `${LEGENDA.altura}cqw` }}
          >
            {/* Num só span: o espaço é uma grelha, e a letra e o resto não podem ficar em filas diferentes */}
            {cheia ? (
              <span>
                <Palavra palavra={l.palavra} inicialVermelha={inicialVermelha} />
              </span>
            ) : (
              inicialVermelha && <span className={styles.vermelha}>{l.palavra[0]}</span>
            )}
          </span>
        )
      })}
      {!estado.levada && !estado.posta && (
        <span className={styles.solta} style={{ left: `${PALAVRA.x}cqw`, top: `${PALAVRA.y}cqw` }}>
          {cartao('janela')}
        </span>
      )}
      {estado.certo && <Visto x={88} y={10} />}
      <Dedo estado={estado} tamanho={13} desenharLevado={() => <span className={styles.levada}>{cartao('janela')}</span>} />
    </Cena>
  )
}

/** O objetivo das Legendas, antes de começar (só desenhos). */
function Instrucoes({ escalao, aoComecar }) {
  return <InstrucoesEmPaineis titulo="Legendas!" demos={[DemoLegendas]} escalao={escalao} aoComecar={aoComecar} largura={50} />
}

export default Instrucoes
