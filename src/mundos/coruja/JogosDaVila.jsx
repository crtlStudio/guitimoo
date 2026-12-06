import { JogarNoMundo, NivelDoMundo } from '../../comum/componentes/mapaMundo/JogosDoMundo'
import { usePerfil } from '../../comum/componentes/useProgresso'
import Detetive from './jogos/detetive/Detetive'
import Legendas from './jogos/legendas/Legendas'
import Puzzle from './jogos/puzzle/Puzzle'
import { MAPA_CORUJA } from './mapa'

// Os jogos dentro da Vila da Coruja (a lógica, igual em todos os mundos, está
// em comum/componentes/mapaMundo/JogosDoMundo.jsx).

/** Os jogos da Vila, pelo id que se usa no `jogos` do mapa.js. */
const JOGOS = { detetive: Detetive, puzzle: Puzzle, legendas: Legendas }

/** O jogo de um nível da Vila (o primeiro do seu `jogos`). */
function JogoDaVila(props) {
  const Jogo = JOGOS[props.tipos?.[0]] ?? Detetive
  return <Jogo {...props} />
}

/** Um nível da Vila (/mundo/coruja/nivel/1). */
export function NivelDaVila() {
  return <NivelDoMundo mundo={MAPA_CORUJA} Jogo={JogoDaVila} />
}

/** O "Jogar" da Vila (rota /detetive). As outras mascotes: o Detetive de sempre. */
export function DetetiveDaVila() {
  const perfil = usePerfil()
  if (!perfil) return null
  if (perfil.mascoteAtiva !== MAPA_CORUJA.id) return <Detetive />
  return <JogarNoMundo mundo={MAPA_CORUJA} Jogo={JogoDaVila} />
}
