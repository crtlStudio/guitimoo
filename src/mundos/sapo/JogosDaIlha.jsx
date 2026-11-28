import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import EmConstrucao from '../../comum/componentes/mapaMundo/EmConstrucao'
import { usePerfil, useProgresso } from '../../comum/componentes/useProgresso'
import { mudarProgresso, progressoAtual } from '../../comum/progresso/estado'
import { estrelasDosNiveis, nivelEstaAberto, nivelEstaCompleto, somarEstrelasAoNivel } from '../../comum/progresso/mundos'
import Matematica from './jogos/matematica/Matematica'
import { MAPA_SAPO } from './mapa'

// ============================================================
// Os jogos de Matemática dentro da Ilha do Sapo.
//
// - Nível da Ilha (/mundo/sapo/nivel/1): a Matemática só com os jogos desse
//   nível (ex.: a balança e o cartão no nível 1). As estrelas juntam-se às do nível.
// - Botão "Jogar" (/matematica): a Matemática só com os jogos do nível atual
//   (o primeiro aberto por completar). As estrelas juntam-se às desse nível.
//   As outras mascotes continuam a ver a Matemática de sempre, com os 3 jogos.
// Na Ilha as estrelas não dão legos à casa do Sapo: servem para passar de
// nível. Quando chegam às 100, o fim do jogo diz "Passaste de nível!", com
// fogo de artifício. No fim, voltar leva ao mapa da Ilha, com o sapo na pedra do nível.
// ============================================================

/** Se o nível `numero` da Ilha está completo agora. */
const completo = (numero) => nivelEstaCompleto(estrelasDosNiveis(progressoAtual(), MAPA_SAPO.id), numero)

/**
 * Junta as estrelas ganhas às do nível `numero` da Ilha. Se com elas o nível
 * ficou completo, devolve { numero, ultimo } (para o "Passaste de nível!").
 */
const juntarAoNivel = (numero) => (quantas) => {
  const antes = completo(numero)
  mudarProgresso((p) => somarEstrelasAoNivel(p, MAPA_SAPO.id, numero, quantas))
  if (antes || !completo(numero)) return null
  return { numero, ultimo: numero === MAPA_SAPO.niveis.length }
}

/** O endereço do mapa da Ilha, com o sapo na pedra do nível `numero`. */
const mapaNaPedra = (numero) => `${MAPA_SAPO.rota}?pedra=${numero}`

/** Um nível da Ilha: os seus jogos da Matemática, ou o ecrã 🚧 se ainda não tem jogos. */
export function NivelDaIlha() {
  const progresso = useProgresso()
  const numero = Number(useParams().numero)
  const nivel = MAPA_SAPO.niveis.find((n) => n.numero === numero)

  if (!progresso) return null
  if (!nivel?.jogos?.length) return <EmConstrucao mundo={MAPA_SAPO} />
  // Nível fechado (ex.: endereço escrito à mão): volta ao mapa
  if (!nivelEstaAberto(estrelasDosNiveis(progresso, MAPA_SAPO.id), numero)) {
    return <Navigate to={MAPA_SAPO.rota} replace />
  }
  return (
    <Matematica
      key={numero}
      tipos={nivel.jogos}
      perguntas={nivel.rondas}
      voltar={mapaNaPedra(numero)}
      aoGanharEstrelas={juntarAoNivel(numero)}
      nivelDoMundo={{ mapa: MAPA_SAPO, numero }}
      semPecas
    />
  )
}

/** O "Jogar" da Ilha (rota /matematica). */
export function MatematicaDaIlha() {
  const perfil = usePerfil()
  const progresso = useProgresso()
  if (!perfil || !progresso) return null

  // As outras mascotes: a Matemática de sempre
  if (perfil.mascoteAtiva !== MAPA_SAPO.id) return <Matematica />
  return <JogarNoNivelAtual estrelas={estrelasDosNiveis(progresso, MAPA_SAPO.id)} />
}

/** O nível atual: o primeiro aberto, com jogos, ainda por completar (ou o último com jogos). */
function nivelAtualComJogos(estrelas) {
  // Um nível sem jogo (🚧) nunca é o atual: assim nenhum nível abre sem se ter jogado o anterior
  const abertos = MAPA_SAPO.niveis.filter((n) => n.jogos.length > 0 && nivelEstaAberto(estrelas, n.numero))
  return abertos.find((n) => !nivelEstaCompleto(estrelas, n.numero)) ?? abertos.at(-1)
}

/**
 * O "Jogar" da Ilha: só os jogos do nível atual, e as estrelas vão para ele.
 * O nível fica escolhido ao entrar (useState): se ficar completo a meio do
 * jogo, continua-se nele até ao fim (com o "Passaste de nível!"); o seguinte
 * entra no próximo "Jogar" ou no botão "Nível N ▶".
 */
function JogarNoNivelAtual({ estrelas }) {
  const [atual] = useState(() => nivelAtualComJogos(estrelas))
  return (
    <Matematica
      tipos={atual.jogos}
      perguntas={atual.rondas}
      voltar={mapaNaPedra(atual.numero)}
      aoGanharEstrelas={juntarAoNivel(atual.numero)}
      nivelDoMundo={{ mapa: MAPA_SAPO, numero: atual.numero }}
      semPecas
    />
  )
}
