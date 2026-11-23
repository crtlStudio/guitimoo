import { Link } from 'react-router-dom'
import { iniciarMusicaFundo } from '../../comum/audio/musica'
import Moldura from '../../comum/componentes/Moldura'
import imagemInicio from '../../comum/imagens/inicio.webp'
import styles from './Home.module.css'

function Home() {
  return (
    <Moldura imagem={imagemInicio}>
      <Link to="/mascotes" className={styles.botaoJogar} onClick={iniciarMusicaFundo}>
        Jogar
      </Link>
    </Moldura>
  )
}

export default Home
