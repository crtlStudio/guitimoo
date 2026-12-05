import { useEffect, useSyncExternalStore } from 'react'
import { Howl } from 'howler'
import musicaInicio from '../sons/musica-inicio.m4a'
import { inscreverVolume, volumeDe } from './volume'

// Música de fundo partilhada: vive fora das páginas para continuar entre rotas.
const VOLUME_FUNDO = 0.6
const FADE_MS = 800

let musicaFundo = null
let fundoPedido = false // deve estar a tocar (mesmo que ainda esteja a carregar)
let fundoAtivo = false // o jogo já começou (carregaram em Jogar)
let paginasComMusica = 0 // páginas abertas que têm música própria
let retomarTimer = null

// ---- Mute da música (só música: os sons dos jogos não são afetados) ----
const CHAVE_MUDO = 'guitimoo:musicaMuda'
// Música de fundo + música da página aberta, cada uma com o seu volume "normal"
// (o volume real é esse × o volume da música nas Definições)
const musicasAtivas = new Map()
const ouvintes = new Set()

let mudo = false
try {
  mudo = localStorage.getItem(CHAVE_MUDO) === '1'
} catch {
  // sem acesso ao armazenamento: começa com som
}

/** Liga/desliga o som da música e guarda a escolha. */
export function alternarMudo() {
  mudo = !mudo
  musicasAtivas.forEach((_, musica) => musica.mute(mudo))
  try {
    localStorage.setItem(CHAVE_MUDO, mudo ? '1' : '0')
  } catch {
    // ignora: a escolha vale só nesta sessão
  }
  ouvintes.forEach((avisar) => avisar())
}

/** O volume real de uma música: o normal × o escolhido nas Definições. */
const comDefinicoes = (volume) => volume * volumeDe('musica')

// Quando o volume da música muda nas Definições, as músicas a tocar mudam logo
inscreverVolume((tipo) => {
  if (tipo !== 'musica') return
  musicasAtivas.forEach((volume, musica) => {
    musica.volume(comDefinicoes(volume))
  })
})

/** Estado do mute para componentes React (atualiza quando muda). */
export function useMudo() {
  return useSyncExternalStore(
    (avisar) => {
      ouvintes.add(avisar)
      return () => ouvintes.delete(avisar)
    },
    () => mudo,
  )
}

/** Começa a música de fundo em loop, se não estiver já a tocar (no botão Jogar e na escolha das mascotes). */
export function iniciarMusicaFundo() {
  clearTimeout(retomarTimer)
  fundoAtivo = true
  if (paginasComMusica > 0) return
  if (!musicaFundo) {
    musicaFundo = new Howl({
      src: [musicaInicio],
      loop: true,
      volume: comDefinicoes(VOLUME_FUNDO),
      html5: true, // faixa longa: faz streaming em vez de descodificar tudo em memória
      mute: mudo,
    })
    musicasAtivas.set(musicaFundo, VOLUME_FUNDO)
    // O browser só deixa tocar depois do 1.º toque (ex.: página recarregada): toca logo a seguir
    musicaFundo.on('playerror', () => {
      musicaFundo.once('unlock', () => {
        if (fundoPedido && !musicaFundo.playing()) musicaFundo.play()
      })
    })
  }
  musicaFundo.off('fade') // cancela uma paragem que esteja a meio
  musicaFundo.volume(comDefinicoes(VOLUME_FUNDO))
  // (já pedida e ainda a carregar: não se pede outra vez, senão tocavam duas)
  if (!musicaFundo.playing() && (!fundoPedido || musicaFundo.state() === 'loaded')) musicaFundo.play()
  fundoPedido = true
}

/** Pára a música de fundo com um fade curto (volta ao início na próxima vez). */
function pararMusicaFundo() {
  if (!fundoPedido) return
  fundoPedido = false
  const musica = musicaFundo
  if (!musica.playing()) {
    musica.stop() // ainda a carregar: já não chega a ouvir-se
    return
  }
  musica.off('fade')
  musica.fade(musica.volume(), 0, FADE_MS)
  musica.once('fade', () => musica.stop())
}

// Músicas de página já a carregar (ver prepararMusica), pelo endereço do ficheiro
const preparadas = new Map()

/**
 * Começa a carregar a música de uma página, sem a tocar. Quando o
 * useMusicaPagina a pedir, já está pronta e começa logo, sem o atraso de
 * carregar (ex.: no mapa do mundo, para a música entrar mesmo ao mesmo tempo
 * que o fogo de artifício).
 */
export function prepararMusica(src, volume = VOLUME_FUNDO) {
  if (!src || preparadas.has(src)) return
  preparadas.set(src, new Howl({ src: [src], loop: true, volume: comDefinicoes(volume), html5: true, mute: mudo }))
}

/** A música já preparada para este ficheiro (e deixa de estar guardada), ou uma nova. */
function obterMusica(src, volume) {
  const preparada = preparadas.get(src)
  preparadas.delete(src)
  if (!preparada) {
    return new Howl({ src: [src], loop: true, volume: comDefinicoes(volume), html5: true, mute: mudo })
  }
  // O volume e o som podem ter mudado nas Definições enquanto carregava
  preparada.volume(comDefinicoes(volume))
  preparada.mute(mudo)
  return preparada
}

/**
 * Para usar nas páginas com som próprio: pára a música de fundo,
 * toca a música da página em loop e, ao sair, a música de fundo recomeça.
 *   useMusicaPagina(musica)       -> pára o fundo e toca a música do jogo
 *   useMusicaPagina(null)         -> só pára o fundo (página com sons próprios)
 */
export function useMusicaPagina(src, volume = VOLUME_FUNDO) {
  useEffect(() => {
    paginasComMusica++
    clearTimeout(retomarTimer)
    pararMusicaFundo()

    const musica = src ? obterMusica(src, volume) : null
    if (musica) {
      musicasAtivas.set(musica, volume)
      musica.play()
    }

    return () => {
      if (musica) {
        musicasAtivas.delete(musica)
        musica.unload()
      }
      paginasComMusica--
      // Espera um instante: se a página seguinte também tiver música, não recomeça
      clearTimeout(retomarTimer)
      retomarTimer = setTimeout(() => {
        if (fundoAtivo && paginasComMusica === 0) iniciarMusicaFundo()
      }, 0)
    }
  }, [src, volume])
}
