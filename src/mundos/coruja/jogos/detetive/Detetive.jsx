import { useState } from 'react'
import { useMusicaPagina } from '../../../../comum/audio/musica'
import ContadorEstrelas from '../../../../comum/componentes/ContadorEstrelas'
import FimDeJogo from '../../../../comum/componentes/FimDeJogo'
import PaginaJogo from '../../../../comum/componentes/PaginaJogo'
import { useFestaDeNivel } from '../../../../comum/componentes/mapaMundo/useFestaDeNivel'
import { useJogo } from '../../../../comum/componentes/useJogo'
import { useEscalao } from '../../../../comum/componentes/useProgresso'
import { perguntasDoJogo } from './regras/regras'
import musica from '../../sons/musica-detetive.m4a'
import fundo from '../../imagens/detetive_fundo.jpg'
import Instrucoes from './Instrucoes'
import Jogo34 from './Jogo34'
import Jogo56 from './Jogo56'
import Jogo78 from './Jogo78'

/**
 * Página do jogo "Detetive das Profissões": instruções → jogo → fim.
 * O nível vem de fora (escolhido antes). As regras estão em regras/ (nesta pasta).
 *
 * Props (todas opcionais; sem elas, é o jogo de sempre): voltar, aoGanharEstrelas,
 * semPecas, nivelDoMundo e perguntas, como no Português (vêm de JogosDoMundo.jsx,
 * num nível da Vila da Coruja). O `tipos` do nível não se usa: o Detetive só tem um.
 */
function Detetive({ voltar = '/jogos', aoGanharEstrelas, semPecas = false, nivelDoMundo = null, perguntas }) {
  useMusicaPagina(musica)

  // A faixa etária que o jogo usa por dentro ('3-4', '5-6', '7-8'), do nível escolhido
  const escalao = useEscalao()
  // Se já carregou em "Vamos jogar!" (antes disso mostra o objetivo do jogo)
  const [aJogar, setAJogar] = useState(false)
  // O jogo atual: rondas, estrelas e fim (igual em todos os jogos)
  const festa = useFestaDeNivel(aoGanharEstrelas)
  const jogo = useJogo(perguntas ?? perguntasDoJogo(escalao), 'detetive', {
    aoGanharEstrelas: (quantas) => festa.aoGanhar(quantas, jogo.fim),
    semPecas,
  })
  const jogarOutraVez = () => {
    festa.limpar()
    jogo.recomecar()
  }

  return (
    <PaginaJogo titulo="Detetive das Profissões" imagem={fundo} semTitulo voltar={voltar}>
      {!aJogar && <Instrucoes escalao={escalao} aoComecar={() => setAJogar(true)} />}
      {/* O key muda a cada jogo novo: o jogo recomeça do zero */}
      {aJogar && !jogo.fim && escalao === '3-4' && (
        <Jogo34 key={`jogo-${jogo.numero}`} aoAcertar={jogo.aoAcertar} aoErrar={jogo.aoErrar} />
      )}
      {aJogar && !jogo.fim && escalao === '5-6' && (
        <Jogo56 key={`jogo-${jogo.numero}`} aoAcertar={jogo.aoAcertar} aoErrar={jogo.aoErrar} />
      )}
      {aJogar && !jogo.fim && escalao === '7-8' && (
        <Jogo78 key={`jogo-${jogo.numero}`} aoAcertar={jogo.aoAcertar} aoErrar={jogo.aoErrar} />
      )}

      <ContadorEstrelas placar={aJogar ? jogo.placar : null} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} />

      {/* Passou de nível a meio do jogo: 2 s de fogo de artifício, sem apanhar toques */}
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

export default Detetive
