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
// - Botão "Jogar" (/matematica): a Matemática com os jogos de todos os níveis
//   abertos. As estrelas juntam-se às do primeiro desses níveis por completar.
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
      voltar={mapaNaPedra(numero)}
      aoGanharEstrelas={juntarAoNivel(numero)}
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

  const estrelas = estrelasDosNiveis(progresso, MAPA_SAPO.id)
  // Os níveis abertos que já têm jogos: os seus jogos misturam-se no "Jogar"
  const abertos = MAPA_SAPO.niveis.filter((n) => n.jogos.length > 0 && nivelEstaAberto(estrelas, n.numero))
  const tipos = [...new Set(abertos.flatMap((n) => n.jogos))]
  // As estrelas vão para o primeiro desses níveis ainda por completar (ou o
  // último, se já estão todos). Um nível sem jogo (🚧) nunca as recebe aqui:
  // assim nenhum nível abre sem se ter jogado o anterior.
  const atual = abertos.find((n) => !nivelEstaCompleto(estrelas, n.numero)) ?? abertos.at(-1)

  return (
    <Matematica tipos={tipos} voltar={mapaNaPedra(0)} aoGanharEstrelas={juntarAoNivel(atual.numero)} semPecas />
  )
}
