import { imagemDaPalavra } from '../../../../comum/componentes/imagensDasPalavras'
import { DesenhoCubinho } from './Cubinho'
import { textoDaConta } from './regras/ligar'
import styles from './ConteudoDoPar.module.css'

/**
 * Os desenhos de uma quantidade, arrumados em filas dentro do espaço: o
 * número de filas que os deixa maiores sem sair do espaço.
 */
function arrumarDesenhos(quantos, largura, altura) {
  let melhor = { filas: 1, porFila: quantos, tamanho: 0 }
  for (let filas = 1; filas <= 4; filas++) {
    const porFila = Math.ceil(quantos / filas)
    const tamanho = Math.min(largura / porFila, altura / filas) * 0.82
    if (tamanho > melhor.tamanho) melhor = { filas, porFila, tamanho }
  }
  return melhor
}

/**
 * O que está dentro de um quadrado (Liga as colunas) ou de uma peça (Junta
 * as peças): o número, uma conta (ex.: 3 + 2 =) ou a quantidade, em desenhos
 * ou em cubinhos. `largura` e `altura`: o espaço que há (cqw).
 */
function ConteudoDoPar({ quadrado, largura, altura }) {
  if (quadrado.mostra === 'conta') {
    return (
      <span className={`${styles.numero} ${styles.conta}`} style={{ color: quadrado.cor, fontSize: `${Math.min(altura * 0.45, largura / (textoDaConta(quadrado.conta).length * 0.58))}cqw` }}>
        {textoDaConta(quadrado.conta)}
      </span>
    )
  }
  if (quadrado.mostra === 'numero') {
    return (
      <span className={styles.numero} style={{ color: quadrado.cor, fontSize: `${altura * 0.62}cqw` }}>
        {quadrado.numero}
      </span>
    )
  }
  const { porFila, tamanho } = arrumarDesenhos(quadrado.numero, largura * 0.88, altura * 0.86)
  return (
    <span className={styles.desenhos} style={{ gridTemplateColumns: `repeat(${porFila}, ${tamanho}cqw)` }}>
      {Array.from({ length: quadrado.numero }, (_, i) =>
        quadrado.mostra === 'cubos' ? (
          <DesenhoCubinho key={i} cor={quadrado.cor} className={styles.desenho} />
        ) : (
          <img key={i} className={styles.desenho} src={imagemDaPalavra(quadrado.desenho)} alt="" draggable="false" />
        ),
      )}
    </span>
  )
}

export default ConteudoDoPar
