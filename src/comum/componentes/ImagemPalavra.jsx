import { imagemDaPalavra } from './imagensDasPalavras'
import styles from './ImagemPalavra.module.css'

/**
 * O desenho de uma palavra: a imagem da pasta icones_gerais ou, se ainda
 * não houver, o emoji. O tamanho vem do className (o font-size): a imagem
 * ocupa o mesmo espaço que o emoji ocuparia. É só decoração: a palavra já
 * está escrita ou dita à volta.
 *
 * Props:
 * - palavra: 'GATO', 'LEÃO', 'gato'... (acentos e maiúsculas não importam;
 *   pode faltar: fica o emoji)
 * - emoji: o emoji de reserva
 * - className: o tamanho em cada sítio
 */
function ImagemPalavra({ palavra, emoji, className = '' }) {
  const imagem = imagemDaPalavra(palavra)
  return (
    <span className={className} aria-hidden="true">
      {imagem ? <img className={styles.imagem} src={imagem} alt="" draggable="false" /> : emoji}
    </span>
  )
}

export default ImagemPalavra
