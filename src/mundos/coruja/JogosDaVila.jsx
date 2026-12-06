import { JogarNoMundo, NivelDoMundo } from '../../comum/componentes/mapaMundo/JogosDoMundo'
import { usePerfil } from '../../comum/componentes/useProgresso'
import Detetive from './jogos/detetive/Detetive'
import Legendas from './jogos/legendas/Legendas'
import Puzzle from './jogos/puzzle/Puzzle'
import Revestimento from './jogos/revestimento/Revestimento'
import { MAPA_CORUJA } from './mapa'

// Os jogos dentro da Vila da Coruja (a lógica, igual em todos os mundos, está
// em comum/componentes/mapaMundo/JogosDoMundo.jsx).

/** Os jogos da própria Vila, pelo id que se usa no `jogos` do mapa.js. */
const JOGOS_DA_VILA = { detetive: Detetive, puzzle: Puzzle, legendas: Legendas, revestimento: Revestimento }

/**
 * Os ecrãs da Vila. `deFora` = jogos de outros mundos, pelo id (ex.: { memoria }):
 * vêm do App.jsx, porque um mundo não importa ficheiros de outro.
 * Chamar uma só vez (fora de componentes), para os ecrãs não mudarem a cada render.
 */
export function criarJogosDaVila(deFora = {}) {
  const JOGOS = { ...deFora, ...JOGOS_DA_VILA }

  /** O jogo de um nível da Vila (o primeiro do seu `jogos`). */
  function JogoDaVila(props) {
    const Jogo = JOGOS[props.tipos?.[0]] ?? Detetive
    return <Jogo {...props} />
  }

  /** Um nível da Vila (/mundo/coruja/nivel/1). */
  function NivelDaVila() {
    return <NivelDoMundo mundo={MAPA_CORUJA} Jogo={JogoDaVila} />
  }

  /** O "Jogar" da Vila (rota /detetive). As outras mascotes: o Detetive de sempre. */
  function DetetiveDaVila() {
    const perfil = usePerfil()
    if (!perfil) return null
    if (perfil.mascoteAtiva !== MAPA_CORUJA.id) return <Detetive />
    return <JogarNoMundo mundo={MAPA_CORUJA} Jogo={JogoDaVila} />
  }

  return { NivelDaVila, DetetiveDaVila }
}
