import { Routes, Route } from 'react-router-dom'
import Guarda from './comum/componentes/Guarda'
import Home from './paginas/home/Home'
import Niveis from './paginas/niveis/Niveis'
import Mascotes from './paginas/mascotes/Mascotes'
import Jogos from './paginas/jogos/Jogos'
import Construcao from './paginas/construcao/Construcao'
import Objetivo from './paginas/objetivo/Objetivo'
import Matematica from './mundos/sapo/jogos/matematica/Matematica'
import Portugues from './mundos/panda/jogos/portugues/Portugues'
import Memoria from './mundos/tartaruga/jogos/memoria/Memoria'
import Horas from './mundos/tartaruga/jogos/horas/Horas'
import Detetive from './mundos/coruja/jogos/detetive/Detetive'

// O percurso: início → nível → mascote → jogo.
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
      </Route>
      <Route element={<Guarda nivel mascote />}>
        <Route path="/objetivo" element={<Objetivo />} />
        <Route path="/jogos" element={<Jogos />} />
        <Route path="/construcao" element={<Construcao />} />
        <Route path="/matematica" element={<Matematica />} />
        <Route path="/portugues" element={<Portugues />} />
        <Route path="/memoria" element={<Memoria />} />
        <Route path="/horas" element={<Horas />} />
        <Route path="/detetive" element={<Detetive />} />
      </Route>
    </Routes>
  )
}

export default App
