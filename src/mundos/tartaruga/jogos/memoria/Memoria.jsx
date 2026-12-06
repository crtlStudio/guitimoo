import { useState } from 'react'
import { alternarMudo, useMudo, useMusicaPagina } from '../../../../comum/audio/musica'
import ContadorEstrelas from '../../../../comum/componentes/ContadorEstrelas'
import FimDeJogo from '../../../../comum/componentes/FimDeJogo'
import PaginaJogo from '../../../../comum/componentes/PaginaJogo'
import { useFestaDeNivel } from '../../../../comum/componentes/mapaMundo/useFestaDeNivel'
import { useJogo } from '../../../../comum/componentes/useJogo'
import { useEscalao } from '../../../../comum/componentes/useProgresso'
import fundo from '../../imagens/memoria_fundo.jpg'
import Instrucoes from './Instrucoes'
import Jogo34 from './Jogo34'
import JogoSequencia from './JogoSequencia'
import styles from './Memoria.module.css'

// Um jogo são 5 perguntas (5 sons ou 5 sequências)
const PERGUNTAS = 5

/**
 * Página do jogo "Memória" (os sons).
 * O nível vem de fora (escolhido antes); a página mostra as instruções → jogo.
 * Props (opcionais, como no Puzzle): voltar, aoGanharEstrelas, semPecas,
 * nivelDoMundo e perguntas, quando é um nível de um mundo (ex.: a Vila da Coruja).
 */
function Memoria({ voltar = '/jogos', aoGanharEstrelas, semPecas = false, nivelDoMundo = null, perguntas }) {
  // Sem música: os sons são o jogo (mas a música de início pára)
  useMusicaPagina(null)
  // Sem som não se pode jogar: mostramos um aviso por cima de tudo
  const mudo = useMudo()

  // A faixa etária que o jogo usa por dentro ('3-4', '5-6', '7-8'), do nível escolhido
  const escalao = useEscalao()
  const [aJogar, setAJogar] = useState(false) // false = a mostrar as instruções
  // O jogo atual: perguntas, estrelas e fim (igual em todos os jogos)
  const festa = useFestaDeNivel(aoGanharEstrelas)
  const jogo = useJogo(perguntas ?? PERGUNTAS, 'memoria', {
    aoGanharEstrelas: (quantas) => festa.aoGanhar(quantas, jogo.fim),
    semPecas,
  })
  const jogarOutraVez = () => {
    festa.limpar()
    jogo.recomecar()
  }

  // Com o som desligado o jogo sai do ecrã (cala-se) e fica o aviso; ao ligar
  // o som volta com uma ronda nova (o nível e as estrelas ficam guardados)
  const mostrarJogo = aJogar && !mudo && !jogo.fim
  const propsDoJogo = { aoAcertar: jogo.aoAcertar, aoErrar: jogo.aoErrar }

  return (
    <PaginaJogo titulo="Memória" imagem={fundo} semTitulo voltar={voltar}>
      {!aJogar && <Instrucoes escalao={escalao} aoComecar={() => setAJogar(true)} />}

      {/* O key muda a cada jogo novo: o jogo recomeça do zero. Os keys têm
          nomes diferentes ('jogo-…', 'asas-…'): dois elementos lado a lado
          com o mesmo key baralham o React (ficavam jogos antigos no ecrã) */}
      {mostrarJogo && escalao === '3-4' && <Jogo34 key={`jogo-${jogo.numero}`} {...propsDoJogo} />}
      {/* 5–6 e 7–8 usam o mesmo jogo de sequências */}
      {mostrarJogo && escalao !== '3-4' && (
        <JogoSequencia key={`jogo-${escalao}-${jogo.numero}`} escalao={escalao} {...propsDoJogo} />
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

      {mudo && (
        <div className={styles.fundoAviso}>
          <div className={styles.aviso} role="alertdialog" aria-labelledby="aviso-som">
            <p id="aviso-som" className={styles.texto}>
              Sem som não é possível jogar
            </p>
            <button type="button" className={styles.ligar} onClick={alternarMudo} autoFocus>
              Ligar o som
            </button>
          </div>
        </div>
      )}
    </PaginaJogo>
  )
}

export default Memoria
