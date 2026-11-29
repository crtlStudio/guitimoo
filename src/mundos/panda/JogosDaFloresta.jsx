import { JogarNoMundo, NivelDoMundo } from '../../comum/componentes/mapaMundo/JogosDoMundo'
import { usePerfil } from '../../comum/componentes/useProgresso'
import Portugues from './jogos/portugues/Portugues'
import { MAPA_PANDA } from './mapa'

// Os jogos de Português dentro da Floresta do Panda (a lógica, igual em todos
// os mundos, está em comum/componentes/mapaMundo/JogosDoMundo.jsx).

/** Um nível da Floresta (/mundo/panda/nivel/1). */
export function NivelDaFloresta() {
  return <NivelDoMundo mundo={MAPA_PANDA} Jogo={Portugues} />
}

/** O "Jogar" da Floresta (rota /portugues). As outras mascotes: o Português de sempre. */
export function PortuguesDaFloresta() {
  const perfil = usePerfil()
  if (!perfil) return null
  if (perfil.mascoteAtiva !== MAPA_PANDA.id) return <Portugues />
  return <JogarNoMundo mundo={MAPA_PANDA} Jogo={Portugues} />
}
