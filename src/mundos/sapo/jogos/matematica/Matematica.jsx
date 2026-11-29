import { useEffect, useState } from 'react'
import { pararEfeito, tocarEfeito } from '../../../../comum/audio/efeitos'
import { useMusicaPagina } from '../../../../comum/audio/musica'
import FogoDeArtificio from '../../../../comum/componentes/mapaMundo/FogoDeArtificio'
import ContadorEstrelas from '../../../../comum/componentes/ContadorEstrelas'
import FimDeJogo from '../../../../comum/componentes/FimDeJogo'
import PaginaJogo from '../../../../comum/componentes/PaginaJogo'
import { useJogo } from '../../../../comum/componentes/useJogo'
import { useEscalao } from '../../../../comum/componentes/useProgresso'
import { TIPOS, sortearTipo } from '../../../../comum/sorteio/rodizio'
import musica from '../../sons/musica-matematica.m4a'
import fundo from '../../imagens/fundo.webp'
import Instrucoes from './Instrucoes'
import Jogo34 from './Jogo34'
import JogoCartao from './JogoCartao'
import JogoCasinha from './JogoCasinha'
import { IDADES_DO_CARTAO } from './regras/cartao'
import { IDADES_DA_CASINHA } from './regras/casinha'
import { comecarJogo } from './regras/contasDoJogo'
import JogoContas from './JogoContas'
import JogoLogica from './JogoLogica'
import JogoOrdenar from './JogoOrdenar'
import JogoPuzzle from './JogoPuzzle'
import JogoEncontrar from './JogoEncontrar'
import JogoLigar from './JogoLigar'
import JogoJuntar from './JogoJuntar'
import JogoQuantidades from './JogoQuantidades'

// Um jogo são 5 perguntas (se não disserem outro número: ver a prop `perguntas`)
const PERGUNTAS = 5

/** Quanto dura a festa (fogo e som) de passar de nível a meio do jogo, em segundos. */
const FOGO_A_MEIO = 2

/** Os mini-jogos que só existem em algumas idades (os outros existem em todas). */
const IDADES_DE = { cartao: IDADES_DO_CARTAO, casinha: IDADES_DA_CASINHA }

/**
 * As perguntas de UM jogo: cada uma é, ao calhas, uma conta na balança, um
 * padrão de lógica ou um quadro de quantidades (ver rodizio.js). Cada jogo dentro faz uma pergunta e
 * chama aoProxima(); aqui sorteia-se o jogo da pergunta seguinte.
 * (O key muda a cada pergunta: o jogo dela começa do zero.)
 */
function Perguntas({ escalao, jogo, tipos }) {
  // Os jogos que já saíram, por ordem; o último é o da pergunta atual
  const [saidos, setSaidos] = useState(() => [sortearTipo([], Math.random, tipos)])
  const tipo = saidos.at(-1)
  const proxima = () => setSaidos((s) => [...s, sortearTipo(s, Math.random, tipos)])
  const props = { aoAcertar: jogo.aoAcertar, aoErrar: jogo.aoErrar, aoProxima: proxima }
  const chave = `${tipo}-${saidos.length}`

  if (tipo === 'cartao') return <JogoCartao key={chave} escalao={escalao} {...props} />
  if (tipo === 'casinha') return <JogoCasinha key={chave} escalao={escalao} {...props} />
  if (tipo === 'logica') return <JogoLogica key={chave} escalao={escalao} {...props} />
  // As Sequências (nível 2 da Ilha): o jogo da lógica com padrões de grupos (ex.: 2 azuis, 1 verde, 3 amarelos)
  if (tipo === 'sequencias') return <JogoLogica key={chave} escalao={escalao} sequencias {...props} />
  // As Sequências só com desenhos (frutas, animais...), sem cubinhos
  if (tipo === 'sequenciasIcones') return <JogoLogica key={chave} escalao={escalao} sequencias soDesenhos {...props} />
  // Ordenar os números no tabuleiro de madeira (nível 2 da Ilha)
  if (tipo === 'ordenar') return <JogoOrdenar key={chave} escalao={escalao} {...props} />
  // O puzzle com bocados da imagem da ilha (nível 2 da Ilha)
  if (tipo === 'puzzle') return <JogoPuzzle key={chave} escalao={escalao} {...props} />
  // Encontrar os números escondidos nos pedaços de uma imagem (nível 3 da Ilha)
  if (tipo === 'encontrar') return <JogoEncontrar key={chave} escalao={escalao} {...props} />
  // Ligar cada número à sua quantidade, na outra coluna (nível 4 da Ilha)
  if (tipo === 'ligar') return <JogoLigar key={chave} escalao={escalao} {...props} />
  // Liga as colunas só com números e quantidades (sem contas)
  if (tipo === 'ligarQuantidades') return <JogoLigar key={chave} escalao={escalao} contas="nenhuma" {...props} />
  // Juntar as peças: cada número (ou conta) encaixa na peça da sua quantidade (nível 4 da Ilha)
  if (tipo === 'juntar') return <JogoJuntar key={chave} escalao={escalao} {...props} />
  // Os legos só com contas: cada conta encaixa na sua quantidade (no Fácil, sem contas: números)
  if (tipo === 'juntarContas') return <JogoJuntar key={chave} escalao={escalao} contas="todas" {...props} />
  if (tipo === 'quantidades') return <JogoQuantidades key={chave} escalao={escalao} {...props} />
  if (escalao === '3-4') return <Jogo34 key={chave} {...props} />
  // 5–6 e 7–8: o mesmo jogo de contas (as regras de cada idade estão em contas.js)
  return <JogoContas key={chave} escalao={escalao} {...props} />
}

/**
 * Página do jogo "Matemática e Lógica": contas na balança, padrões de
 * lógica e quadros de quantidades, misturados ao calhas. O nível vem de fora (escolhido antes);
 * a página mostra as instruções → jogo.
 *
 * Props (todas opcionais; sem elas, é o jogo de sempre, com os 3 jogos):
 * - tipos: os jogos que podem sair (ex.: ['balanca', 'cartao', 'casinha'] no nível 1 da
 *   Ilha do Sapo; o 'cartao' e a 'casinha' só existem na Ilha)
 * - voltar: para onde vão o botão voltar e o "Outro jogo" (ex.: o mapa da Ilha)
 * - aoGanharEstrelas(quantas): avisa das estrelas ganhas (ex.: para as juntar
 *   às do nível da Ilha que se está a jogar). Se com elas um nível ficou
 *   completo, devolve { numero, ultimo } e o fim mostra "Passaste de nível!"
 * - semPecas: as estrelas não dão peças (legos) à mascote (na Ilha do Sapo)
 * - nivelDoMundo: { mapa, numero } do nível que recebe as estrelas → o fim
 *   mostra quantas faltam para o nível seguinte
 * - perguntas: quantas perguntas tem o jogo (ex.: 8 no desafio final da Ilha; por omissão 5)
 */
function Matematica({ tipos = TIPOS, voltar = '/jogos', aoGanharEstrelas, semPecas = false, nivelDoMundo = null, perguntas = PERGUNTAS }) {
  useMusicaPagina(musica)

  // Ao abrir a página: ainda não saiu nenhuma conta (ver contasDoJogo.js).
  // Assim a mesma conta não se repete enquanto a criança joga, nem entre a
  // balança, o cartão e a casinha.
  useEffect(() => comecarJogo(), [])

  // A faixa etária que o jogo usa por dentro ('3-4', '5-6', '7-8'), do nível escolhido
  const escalao = useEscalao()
  // Os jogos que não existem nesta idade ficam de fora (ver IDADES_DE)
  const daIdade = tipos.filter((t) => !IDADES_DE[t] || IDADES_DE[t].includes(escalao))
  // Nenhum jogo desta idade (ex.: o nível só com o cartão, no Fácil): a balança
  const tiposDaIdade = daIdade.length > 0 ? daIdade : tipos === TIPOS ? TIPOS : ['balanca']
  const [aJogar, setAJogar] = useState(false) // false = a mostrar as instruções
  // O jogo atual: perguntas, estrelas e fim (igual em todos os jogos)
  // Se as estrelas deste jogo completarem um nível do mundo, o aviso devolve
  // { numero, ultimo }: guarda-se para o ecrã do fim ("Passaste de nível!")
  const [passouDeNivel, setPassouDeNivel] = useState(null)
  // Chegou às 100 a meio do jogo: fogo de artifício e o seu som durante 2 s
  // (no fim do jogo, o "Passaste de nível!" tem a sua festa)
  const [fogo, setFogo] = useState(0)
  const aoGanhar = (quantas) => {
    const passou = aoGanharEstrelas?.(quantas)
    if (!passou) return
    setPassouDeNivel(passou)
    if (!jogo.fim) setFogo((f) => f + 1)
  }
  useEffect(() => {
    if (!fogo) return
    tocarEfeito('fogo')
    const baixar = setTimeout(() => pararEfeito('fogo', 400), (FOGO_A_MEIO - 0.4) * 1000)
    return () => clearTimeout(baixar)
  }, [fogo])
  const jogo = useJogo(perguntas ?? PERGUNTAS, 'matematica', { aoGanharEstrelas: aoGanhar, semPecas })
  const jogarOutraVez = () => {
    setPassouDeNivel(null)
    jogo.recomecar()
  }

  return (
    <PaginaJogo titulo="Matemática e Lógica" imagem={fundo} semTitulo voltar={voltar}>
      {/* Os jogos só aparecem depois de "Vamos jogar!" (antes disso ficariam por
          baixo do cartão das instruções). O key muda a cada jogo novo. */}
      {aJogar && !jogo.fim && <Perguntas key={`jogo-${jogo.numero}`} escalao={escalao} jogo={jogo} tipos={tiposDaIdade} />}

      <ContadorEstrelas placar={aJogar ? jogo.placar : null} ganho={jogo.ganho} nivelDoMundo={nivelDoMundo} />

      {/* Passou de nível a meio do jogo: 2 s de fogo de artifício, sem apanhar toques */}
      {fogo > 0 && !jogo.fim && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 4, overflow: 'hidden', pointerEvents: 'none' }}>
          <FogoDeArtificio key={fogo} duracao={FOGO_A_MEIO} />
        </div>
      )}
      {jogo.fim && (
        <FimDeJogo
          placar={jogo.placar}
          premio={jogo.premio}
          aoJogarOutraVez={jogarOutraVez}
          voltar={voltar}
          semPecas={semPecas}
          passouDeNivel={passouDeNivel}
          nivelDoMundo={nivelDoMundo}
        />
      )}

      {!aJogar && <Instrucoes escalao={escalao} tipos={tiposDaIdade} aoComecar={() => setAJogar(true)} />}
    </PaginaJogo>
  )
}

export default Matematica
