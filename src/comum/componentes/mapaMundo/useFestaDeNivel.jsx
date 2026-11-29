import { useEffect, useState } from 'react'
import { pararEfeito, tocarEfeito } from '../../audio/efeitos'
import FogoDeArtificio from './FogoDeArtificio'

/** Quanto dura a festa (fogo e som) de passar de nível a meio do jogo, em segundos. */
const FOGO_A_MEIO = 2

/**
 * A festa de passar de nível num jogo de um mundo. Se as estrelas completarem
 * o nível, o aviso `aoGanharEstrelas` devolve { numero, ultimo }: guarda-se
 * para o ecrã do fim ("Passaste de nível!") e, a meio do jogo, há 2 s de fogo
 * de artifício com o seu som (no fim, o "Passaste de nível!" tem a sua festa).
 *
 * Devolve: passouDeNivel; aoGanhar(quantas, fim); limpar() (jogo novo); e
 * fogo (o que se desenha por cima do jogo, sem apanhar toques).
 */
export function useFestaDeNivel(aoGanharEstrelas) {
  const [passouDeNivel, setPassouDeNivel] = useState(null)
  const [vez, setVez] = useState(0)

  const aoGanhar = (quantas, fim) => {
    const passou = aoGanharEstrelas?.(quantas)
    if (!passou) return
    setPassouDeNivel(passou)
    if (!fim) setVez((v) => v + 1)
  }

  useEffect(() => {
    if (!vez) return
    tocarEfeito('fogo')
    const baixar = setTimeout(() => pararEfeito('fogo', 400), (FOGO_A_MEIO - 0.4) * 1000)
    return () => clearTimeout(baixar)
  }, [vez])

  const fogo = vez > 0 && (
    <div style={{ position: 'absolute', inset: 0, zIndex: 4, overflow: 'hidden', pointerEvents: 'none' }}>
      <FogoDeArtificio key={vez} duracao={FOGO_A_MEIO} />
    </div>
  )

  return { passouDeNivel, aoGanhar, limpar: () => setPassouDeNivel(null), fogo }
}
