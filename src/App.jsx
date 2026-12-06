import { Routes, Route } from 'react-router-dom'
import Guarda from './comum/componentes/Guarda'
import MapaMundo from './comum/componentes/mapaMundo/MapaMundo'
import { MAPA_SAPO } from './mundos/sapo/mapa'
import { MAPA_PANDA } from './mundos/panda/mapa'
import { MAPA_CORUJA } from './mundos/coruja/mapa'
import Home from './paginas/home/Home'
import Niveis from './paginas/niveis/Niveis'
import Mascotes from './paginas/mascotes/Mascotes'
import Jogos from './paginas/jogos/Jogos'
import Construcao from './paginas/construcao/Construcao'
import Objetivo from './paginas/objetivo/Objetivo'
import { MatematicaDaIlha, NivelDaIlha } from './mundos/sapo/JogosDaIlha'
import { NivelDaFloresta, PortuguesDaFloresta } from './mundos/panda/JogosDaFloresta'
import Memoria from './mundos/tartaruga/jogos/memoria/Memoria'
import Horas from './mundos/tartaruga/jogos/horas/Horas'
import { criarJogosDaVila } from './mundos/coruja/JogosDaVila'

// A Vila da Coruja também usa a Memória (da Tartaruga) no nível 4
const { DetetiveDaVila, NivelDaVila } = criarJogosDaVila({ memoria: Memoria })

// O percurso: início → mascote → nível → jogo (o Sapo: início → mascote → Ilha do Sapo).
// A <Guarda> manda a criança para trás se faltar escolher alguma coisa
// (ex.: abrir um jogo sem ter escolhido o nível).
// A rota de cada jogo é o seu id em config.js (e o nome da sua pasta).
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Primeiro a mascote, depois o nível (o nível precisa da mascote) */}
      <Route path="/mascotes" element={<Mascotes />} />
      <Route element={<Guarda mascote />}>
        <Route path="/nivel" element={<Niveis />} />
        {/* Os mundos das mascotes: o mapa e os níveis (o config de cada mundo está na pasta dele) */}
        <Route path="/mundo/sapo" element={<MapaMundo key="sapo" mundo={MAPA_SAPO} />} />
        <Route path="/mundo/panda" element={<MapaMundo key="panda" mundo={MAPA_PANDA} />} />
        <Route path="/mundo/coruja" element={<MapaMundo key="coruja" mundo={MAPA_CORUJA} />} />
      </Route>
      <Route element={<Guarda nivel mascote />}>
        <Route path="/objetivo" element={<Objetivo />} />
        <Route path="/jogos" element={<Jogos />} />
        <Route path="/construcao" element={<Construcao />} />
        {/* Os níveis da Ilha (o jogo do nível, ou 🚧) e o Jogar: precisam da dificuldade */}
        <Route path="/mundo/sapo/nivel/:numero" element={<NivelDaIlha />} />
        <Route path="/mundo/panda/nivel/:numero" element={<NivelDaFloresta />} />
        <Route path="/mundo/coruja/nivel/:numero" element={<NivelDaVila />} />
        <Route path="/matematica" element={<MatematicaDaIlha />} />
        <Route path="/portugues" element={<PortuguesDaFloresta />} />
        <Route path="/memoria" element={<Memoria />} />
        <Route path="/horas" element={<Horas />} />
        <Route path="/detetive" element={<DetetiveDaVila />} />
      </Route>
    </Routes>
  )
}

export default App
