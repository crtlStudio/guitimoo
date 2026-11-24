import '@fontsource/fredoka/600.css'
import BotaoSom from './BotaoSom'
import BotaoVoltar from './BotaoVoltar'
import Moldura from './Moldura'
import styles from './PaginaJogo.module.css'

/**
 * Estrutura comum das páginas de cada jogo: moldura fina (igual à da home),
 * botão voltar para a escolha dos jogos, botão de som e título.
 * `imagem` é opcional; `children` fica por cima da área dentro da moldura.
 * Com `semTitulo`, o título fica escondido (para os jogos terem mais espaço),
 * mas continua a ser lido pelos leitores de ecrã.
 * `voltar` é para onde vai o botão voltar (por omissão, a escolha dos jogos;
 * nos jogos de um mundo, o mapa do mundo).
 */
function PaginaJogo({ titulo, imagem, semTitulo = false, voltar = '/jogos', children }) {
  return (
    <Moldura imagem={imagem}>
      <div className={styles.cantos}>
        <BotaoVoltar para={voltar} />
        <BotaoSom />
      </div>
      <h1 className={`${styles.titulo} ${semTitulo ? styles.escondido : ''}`}>{titulo}</h1>
      {children}
    </Moldura>
  )
}

export default PaginaJogo
