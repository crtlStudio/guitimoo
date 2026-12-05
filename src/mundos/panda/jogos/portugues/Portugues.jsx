import { useState } from 'react'
import { useMusicaPagina } from '../../../../comum/audio/musica'
import PaginaJogo from '../../../../comum/componentes/PaginaJogo'
import { sortearFrase, sortearOrdem } from './regras/frases'
import { useEscalao } from '../../../../comum/componentes/useProgresso'
import { porSair, sortearTipo } from '../../../../comum/sorteio/rodizio'
import musica from '../../sons/musica-portugues.m4a'
import fundo from '../../imagens/portugues_fundo_2.webp'
import ContadorEstrelas from '../../../../comum/componentes/ContadorEstrelas'
import FimDeJogo from '../../../../comum/componentes/FimDeJogo'
import { useFestaDeNivel } from '../../../../comum/componentes/mapaMundo/useFestaDeNivel'
import { useJogo } from '../../../../comum/componentes/useJogo'
import Instrucoes from './Instrucoes'
import Jogo34 from './Jogo34'
import Jogo56 from './Jogo56'
import Jogo78 from './Jogo78'
import JogoCaixa from './JogoCaixa'
import JogoCruzadas from './JogoCruzadas'
import JogoFalhas from './JogoFalhas'
import JogoFrases from './JogoFrases'
import JogoInicial from './JogoInicial'
import JogoPlural from './JogoPlural'
import JogoSilabas from './JogoSilabas'

/** Um jogo de Português são 5 rondas (vitórias), se não disserem outro número (a prop `perguntas`). */
const RONDAS = 5

/**
 * Os jogos que podem sair em cada ronda: o de cada nível (as letras no
 * Fácil, a sopa de letras no Médio e no Difícil) e a caixa das palavras.
 * Na Floresta do Panda, cada nível diz os seus: 'letras', 'sopa', 'caixa', 'inicio', 'fim', 'rimas', 'silabas', 'frases', 'ordena', 'plural', 'genero' ou 'cruzadas'
 * (as letras e a sopa existem em todas as dificuldades).
 */
const TIPOS = ['nivel', 'caixa']

/**
 * As rondas de UM jogo: cada uma é, ao calhas, o jogo do nível ou a caixa
 * (um jogo só volta a sair depois de saírem todos). Cada jogo faz uma ronda e chama
 * aoProxima(); aqui sorteia-se o da ronda seguinte. Uma sopa de letras com
 * 3 palavras conta como 1 vitória. (O key muda a cada ronda: começa do zero.)
 */
function Rondas({ escalao, jogo, tipos, nivelDoMundo }) {
  // Os jogos que já saíram, por ordem; o último é o da ronda atual
  const [saidos, setSaidos] = useState(() => [sortearTipo([], Math.random, tipos)])
  const tipo = saidos.at(-1)
  const proxima = () => setSaidos((s) => [...s, sortearTipo(s, Math.random, porSair(s, tipos))])
  const props = { aoAcertar: jogo.aoAcertar, aoErrar: jogo.aoErrar, aoProxima: proxima }
  const chave = `${tipo}-${saidos.length}`

  // Na sopa de letras a grelha ocupa o meio do ecrã: o contador de estrelas
  // vai para a coluna da direita, por baixo das palavras
  const contadorNaColuna = <ContadorEstrelas placar={jogo.placar} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} naColuna />
  const jogoDaRonda = tipo !== 'nivel' ? tipo : escalao === '3-4' ? 'letras' : 'sopa'
  const sopaDeLetras = jogoDaRonda === 'sopa'

  let ronda
  if (jogoDaRonda === 'caixa') ronda = <JogoCaixa key={chave} escalao={escalao} {...props} />
  else if (tipo === 'frases') ronda = <JogoFrases key={chave} escalao={escalao} sortear={sortearFrase} {...props} />
  else if (tipo === 'ordena') ronda = <JogoFrases key={chave} escalao={escalao} sortear={sortearOrdem} madeira {...props} />
  else if (tipo === 'plural') ronda = <JogoPlural key={chave} escalao={escalao} {...props} />
  else if (tipo === 'genero') ronda = <JogoPlural key={chave} escalao={escalao} genero {...props} />
  else if (tipo === 'cruzadas') ronda = <JogoCruzadas key={chave} escalao={escalao} {...props} />
  else if (tipo === 'silabas') ronda = <JogoSilabas key={chave} escalao={escalao} {...props} />
  // As palavras parecidas: começa igual, acaba igual ou rima
  else if (tipo === 'inicio' || tipo === 'fim') ronda = <JogoInicial key={chave} tipo={tipo} {...props} />
  else if (tipo === 'rimas') ronda = <JogoInicial key={chave} tipo="rima" {...props} />
  // O puzzle da palavra ('letras'); a letra igual (Jogo34) é só do jogo de sempre, no Fácil
  else if (tipo === 'letras') ronda = <JogoFalhas key={chave} escalao={escalao} {...props} />
  else if (jogoDaRonda === 'letras') ronda = <Jogo34 key={chave} acertos={jogo.placar.feitas} {...props} />
  else if (escalao !== '7-8') ronda = <Jogo56 key={chave} escalao={escalao} contador={contadorNaColuna} {...props} />
  else ronda = <Jogo78 key={chave} contador={contadorNaColuna} {...props} />

  return (
    <>
      {ronda}
      {/* Fora da sopa de letras, o contador fica em cima ao centro */}
      {!sopaDeLetras && <ContadorEstrelas placar={jogo.placar} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} />}
    </>
  )
}

/**
 * Página do jogo "Português": as letras, a sopa de letras e a caixa das
 * palavras, misturadas ao calhas. O nível vem de fora (escolhido antes);
 * a página mostra as instruções → jogo.
 *
 * Props (todas opcionais; sem elas, é o jogo de sempre): tipos, voltar,
 * aoGanharEstrelas, semPecas, nivelDoMundo e perguntas, como na Matemática
 * (vêm de JogosDoMundo.jsx, num nível da Floresta do Panda).
 */
function Portugues({ tipos = TIPOS, voltar = '/jogos', aoGanharEstrelas, semPecas = false, nivelDoMundo = null, perguntas = RONDAS }) {
  useMusicaPagina(musica)

  // A faixa etária que o jogo usa por dentro ('3-4', '5-6', '7-8'), do nível escolhido
  const escalao = useEscalao()
  // Completar a frase, o plural, o género e as palavras cruzadas não existem no Fácil (a criança ainda não lê)
  const tiposDaIdade = escalao === '3-4' ? tipos.filter((t) => !['frases', 'plural', 'genero', 'cruzadas'].includes(t)) : tipos
  // Se já carregou em "Vamos jogar!" (antes disso mostra o objetivo do jogo)
  const [aJogar, setAJogar] = useState(false)
  // O jogo atual: rondas, estrelas e fim (igual em todos os jogos)
  const festa = useFestaDeNivel(aoGanharEstrelas)
  const jogo = useJogo(perguntas, 'portugues', {
    aoGanharEstrelas: (quantas) => festa.aoGanhar(quantas, jogo.fim),
    semPecas,
  })
  const jogarOutraVez = () => {
    festa.limpar()
    jogo.recomecar()
  }

  return (
    // O título fica escondido, para o jogo ter mais espaço
    <PaginaJogo titulo="Português" imagem={fundo} semTitulo voltar={voltar}>
      {!aJogar && <Instrucoes escalao={escalao} tipos={tiposDaIdade} aoComecar={() => setAJogar(true)} />}
      {/* O key muda a cada jogo novo: o sorteio recomeça do zero */}
      {aJogar && !jogo.fim && <Rondas key={`jogo-${jogo.numero}`} escalao={escalao} jogo={jogo} tipos={tiposDaIdade} nivelDoMundo={nivelDoMundo} />}

      {/* Nas instruções e no fim do jogo, o contador fica em cima ao centro */}
      {(!aJogar || jogo.fim) && (
        <ContadorEstrelas placar={aJogar ? jogo.placar : null} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} />
      )}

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

export default Portugues
