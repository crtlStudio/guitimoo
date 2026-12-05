import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { mudarProgresso, progressoAtual } from '../../progresso/estado'
import { estrelasDosNiveis, nivelEstaCompleto, nivelNaDificuldade, podeJogarNivel, somarEstrelasAoNivel } from '../../progresso/mundos'
import { useProgresso } from '../useProgresso'
import EmConstrucao from './EmConstrucao'

// ============================================================
// Os jogos dentro do mundo de uma mascote (igual em todos os mundos).
//
// - Nível do mundo (ex.: /mundo/sapo/nivel/1): o jogo do mundo (`Jogo`, ex.: a
//   Matemática) só com os mini-jogos desse nível.
// - Botão "Jogar": o mesmo, com o nível atual (o 1.º aberto por completar).
// As estrelas juntam-se às do nível e não dão peças: servem para passar de
// nível. Às 100, o fim do jogo diz "Passaste de nível!". Voltar leva ao
// mapa, com a mascote na pedra do nível.
//
// Props: mundo (o MAPA_... do mapa.js) e Jogo (a página do jogo).
// ============================================================

/** Se o nível `numero` do mundo está completo agora. */
const completo = (mundo, numero) => nivelEstaCompleto(estrelasDosNiveis(progressoAtual(), mundo.id), numero)

/**
 * Junta as estrelas ganhas às do nível `numero`. Se com elas o nível ficou
 * completo, devolve { numero, ultimo } (para o "Passaste de nível!").
 */
const juntarAoNivel = (mundo, numero) => (quantas) => {
  const antes = completo(mundo, numero)
  mudarProgresso((p) => somarEstrelasAoNivel(p, mundo.id, numero, quantas))
  if (antes || !completo(mundo, numero)) return null
  return { numero, ultimo: numero === mundo.niveis.length }
}

/** As props do jogo, para jogar um nível do mundo. */
const propsDoNivel = (mundo, nivel) => ({
  tipos: nivel.jogos,
  perguntas: nivel.rondas,
  voltar: `${mundo.rota}?pedra=${nivel.numero}`,
  aoGanharEstrelas: juntarAoNivel(mundo, nivel.numero),
  nivelDoMundo: { mapa: mundo, numero: nivel.numero },
  semPecas: true,
})

/** Um nível do mundo: os seus mini-jogos, ou o ecrã 🚧 se ainda não tem nenhum. */
export function NivelDoMundo({ mundo, Jogo }) {
  const progresso = useProgresso()
  const numero = Number(useParams().numero)
  const doMapa = mundo.niveis.find((n) => n.numero === numero)

  if (!progresso) return null
  const nivel = doMapa && nivelNaDificuldade(progresso, doMapa)
  if (!nivel?.jogos?.length) return <EmConstrucao mundo={mundo} />
  // Nível fechado (ex.: endereço escrito à mão): volta ao mapa
  if (!podeJogarNivel(progresso, mundo.id, numero)) {
    return <Navigate to={mundo.rota} replace />
  }
  return <Jogo key={numero} {...propsDoNivel(mundo, nivel)} />
}

/** O nível atual: o primeiro aberto, com jogos, ainda por completar (ou o último com jogos). */
function nivelAtualComJogos(mundo, progresso) {
  const estrelas = estrelasDosNiveis(progresso, mundo.id)
  // Um nível sem jogo (🚧) nunca é o atual: assim nenhum nível abre sem se ter jogado o anterior
  const abertos = mundo.niveis.filter((n) => n.jogos.length > 0 && podeJogarNivel(progresso, mundo.id, n.numero))
  return nivelNaDificuldade(progresso, abertos.find((n) => !nivelEstaCompleto(estrelas, n.numero)) ?? abertos.at(-1))
}

/**
 * O "Jogar": só os mini-jogos do nível atual, e as estrelas vão para ele. O
 * nível fica escolhido ao entrar (useState): se ficar completo a meio do
 * jogo, continua-se nele até ao fim; o seguinte entra no próximo "Jogar" ou
 * no botão "Nível N ▶". (Montar só quando o progresso já foi lido.)
 */
export function JogarNoMundo({ mundo, Jogo }) {
  const [atual] = useState(() => nivelAtualComJogos(mundo, progressoAtual()))
  return <Jogo {...propsDoNivel(mundo, atual)} />
}
