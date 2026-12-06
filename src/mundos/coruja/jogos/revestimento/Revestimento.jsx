import { useState } from 'react'
import { useMusicaPagina } from '../../../../comum/audio/musica'
import ContadorEstrelas from '../../../../comum/componentes/ContadorEstrelas'
import FimDeJogo from '../../../../comum/componentes/FimDeJogo'
import PaginaJogo from '../../../../comum/componentes/PaginaJogo'
import { useFestaDeNivel } from '../../../../comum/componentes/mapaMundo/useFestaDeNivel'
import { useJogo } from '../../../../comum/componentes/useJogo'
import { useEscalao } from '../../../../comum/componentes/useProgresso'
import musica from '../../sons/musica-detetive.m4a'
import fundo from '../../imagens/detetive_fundo.jpg'
import Instrucoes from './Instrucoes'
import JogoRevestimento from './JogoRevestimento'
import { RONDAS } from './regras/revestimento'

/**
 * Página do jogo "Qual é a minha família?" (Vila da Coruja): instruções → jogo → fim.
 * Props como as do Detetive (vêm de JogosDoMundo.jsx, num nível da Vila).
 */
function Revestimento({ voltar = '/jogos', aoGanharEstrelas, semPecas = false, nivelDoMundo = null, perguntas }) {
  useMusicaPagina(musica)

  const escalao = useEscalao()
  const [aJogar, setAJogar] = useState(false)
  const festa = useFestaDeNivel(aoGanharEstrelas)
  const jogo = useJogo(perguntas ?? RONDAS, 'revestimento', {
    aoGanharEstrelas: (quantas) => festa.aoGanhar(quantas, jogo.fim),
    semPecas,
  })
  const jogarOutraVez = () => {
    festa.limpar()
    jogo.recomecar()
  }

  return (
    <PaginaJogo titulo="Qual é a minha família?" imagem={fundo} semTitulo voltar={voltar}>
      {!aJogar && <Instrucoes escalao={escalao} aoComecar={() => setAJogar(true)} />}
      {/* O key muda a cada jogo novo: o jogo recomeça do zero */}
      {aJogar && !jogo.fim && (
        <JogoRevestimento key={`jogo-${jogo.numero}`} escalao={escalao} aoAcertar={jogo.aoAcertar} aoErrar={jogo.aoErrar} />
      )}

      <ContadorEstrelas placar={aJogar ? jogo.placar : null} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} />

      {!jogo.fim && festa.fogo}
      {jogo.fim && (
        <FimDeJogo
          placar={jogo.placar}
          premio={jogo.premio}
          aoJogarOutraVez={jogarOutraVez}
          voltar={voltar}
          semPecas={semPecas}
          passouDeNivel={festa.passouDeNivel}
          nivelDoMundo={nivelDoMundo}
        />
      )}
    </PaginaJogo>
  )
}

export default Revestimento
