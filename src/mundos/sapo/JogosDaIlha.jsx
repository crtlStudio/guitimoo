import { JogarNoMundo, NivelDoMundo } from '../../comum/componentes/mapaMundo/JogosDoMundo'
import { usePerfil } from '../../comum/componentes/useProgresso'
import Matematica from './jogos/matematica/Matematica'
import { MAPA_SAPO } from './mapa'

// Os jogos de Matemática dentro da Ilha do Sapo (a lógica, igual em todos os
// mundos, está em comum/componentes/mapaMundo/JogosDoMundo.jsx).

/** Um nível da Ilha (/mundo/sapo/nivel/1). */
export function NivelDaIlha() {
  return <NivelDoMundo mundo={MAPA_SAPO} Jogo={Matematica} />
}

/** O "Jogar" da Ilha (rota /matematica). As outras mascotes: a Matemática de sempre. */
export function MatematicaDaIlha() {
  const perfil = usePerfil()
  if (!perfil) return null
  if (perfil.mascoteAtiva !== MAPA_SAPO.id) return <Matematica />
  return <JogarNoMundo mundo={MAPA_SAPO} Jogo={Matematica} />
}
