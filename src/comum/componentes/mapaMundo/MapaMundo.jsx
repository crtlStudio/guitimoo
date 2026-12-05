import { motion, useAnimate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { duracaoDoEfeito, pararEfeito, prepararEfeitos, tocarEfeito } from '../../audio/efeitos'
import { prepararMusica, useMusicaPagina } from '../../audio/musica'
import { NIVEIS } from '../../progresso/config'
import { mudarProgresso } from '../../progresso/estado'
import { ESTRELAS_PARA_PASSAR, estrelasDosNiveis, niveisSaltados, nivelNaDificuldade, podeJogarNivel } from '../../progresso/mundos'
import { escolherNivel as escolherDificuldade, perfilAtivo } from '../../progresso/progresso'
import EcraEscolha from '../EcraEscolha'
import IconeNivel from '../IconeNivel'
import { useProgresso } from '../useProgresso'
import { caminhoEntre, imagemDeCostas, lugarDoSapo, pedraDoEndereco, pedrasDoMundo } from './caminho'
import FogoDeArtificio from './FogoDeArtificio'
import styles from './MapaMundo.module.css'

// Tempos das animações (segundos)
const CRESCER = 1.7 // a ilha cresce de pequenina até ao tamanho do palco
const CURVA_DO_CRESCER = [0.25, 1.25, 0.5, 1] // cresce sem pressa, passa um pouco do tamanho e volta
const CHEGADA = 0.6 // o sapo salta de baixo do ecrã para a pedra do início
const SQUASH = 0.35 // o sapo achata ao aterrar
const SALTO = 0.38 // cada salto de pedra em pedra
const BRILHO_ANTES = 0.4 // a pedra brilha um bocadinho antes do 1.º salto
const DEPOIS_DE_CHEGAR = 0.3 // pausa na pedra antes de abrir o nível
const APRESENTACAO = 3 // as etiquetas completas ficam ao lado das pedras antes de irem para a lista
const ENTRE_VOOS = 0.08 // as etiquetas voam para a lista uma a seguir à outra
const DURACAO_DO_FOGO = 4 // o fogo de artifício (o som tem 5,7 s: é cortado aqui)
const FADE_DO_FOGO = 0.6 // o som do fogo vai baixando nestes últimos segundos, para não acabar de repente
const MUSICA_DEPOIS_DO_FOGO = 0 // a música do mundo começa isto depois de o fogo começar (0 = ao mesmo tempo)
// O "filme" do Jogar, a partir da pedra do início (cerca de 3 s no total):
const PULINHO = 0.4 // o sapo (de frente) dá um pulinho de alegria
const VIRAR = 0.4 // vira-se de costas (encolhe de lado, troca a imagem, volta a abrir)
const OLHAR = 0.4 // fica a olhar para a pedra do nível 1, que brilha
const SALTO_GRANDE = 0.8 // o salto da pedra do início para a pedra do nível 1
const ANTES_DE_ENTRAR = 0.7 // na pedra, antes de entrar no jogo

/** O último nível (1 a 5) que já tem estrelas, ou 0 se ainda nenhum começou. */
const ultimoComecado = (estrelas) => estrelas.findLastIndex((e) => e > 0) + 1

/**
 * Onde se toca (e brilha) num nível: o `alvo` do mapa.js (ex.: o canteiro, no
 * mundo do Panda, que fica ao lado dele no caminho) ou, sem ele, a própria pedra.
 */
const alvoDe = (pedra) => pedra.alvo ?? pedra

const esperar = (segundos) => new Promise((fim) => setTimeout(fim, segundos * 1000))

/**
 * O mapa do mundo de uma mascote (ex.: a Ilha do Sapo). É o mesmo ecrã para
 * os 4 mundos: o que muda vem em `mundo`, o mapa.js da pasta de cada mundo.
 *
 * - A ilha, o sapo e as pedras a brilhar estão numa "camada" que faz de
 *   câmara (o zoom da entrada). Por cima, sem zoom: o fogo de artifício, as
 *   etiquetas dos níveis (ao lado de cada pedra), a dificuldade (em cima à
 *   esquerda, por cima das nuvens) e o botão verde "Jogar" (em baixo à
 *   esquerda, a pulsar).
 * - Entrada (ao vir das mascotes): a ilha cresce de pequenina → o sapo
 *   chega → fogo de artifício (4 s) e, ao mesmo tempo, etiquetas e botões.
 *   Tocar no ecrã salta para o fim. Com "reduzir movimento" no sistema, ou
 *   a voltar de um nível (endereço com ?pedra=3), aparece logo o fim, com o
 *   sapo na pedra de onde voltou.
 * - Tocar numa etiqueta (ou na pedra) de um nível aberto: a pedra brilha, o
 *   sapo salta até lá e abre o nível (ou o ecrã 🚧 se ainda não tem jogo).
 */
function MapaMundo({ mundo }) {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const reduzirMovimento = useReducedMotion()
  const progresso = useProgresso()
  const [ambito, animar] = useAnimate()

  const pedras = pedrasDoMundo(mundo)
  const voltouDe = pedraDoEndereco(parametros.get('pedra'), pedras.length)
  // Só se decide uma vez, quando o ecrã abre (useState guarda o 1.º valor)
  const [comEntrada] = useState(voltouDe === null && !reduzirMovimento)
  // Onde está o sapo: na pedra do último nível começado (com estrelas); antes
  // de começar o nível 1, na pedra do início (de frente). Um nível aberto onde
  // ainda não ganhou estrelas não conta: o sapo só fica lá depois de a criança
  // lá jogar. A voltar de um nível (?pedra=1), fica nessa pedra, se já começou.
  const [pedraInicial] = useState(() => {
    const comecado = progresso ? ultimoComecado(estrelasDosNiveis(progresso, mundo.id)) : 0
    return voltouDe !== null && voltouDe > 0 && voltouDe <= comecado ? voltouDe : comecado
  })
  const lugarInicial = lugarDoSapo(pedras[pedraInicial], mundo.alturaDaMascote)

  // 'entrada' (câmara e sapo a chegar) → 'pronto' (cartões e ▶ à vista)
  const [fase, setFase] = useState(comEntrada ? 'entrada' : 'pronto')
  const [saltouAEntrada, setSaltouAEntrada] = useState(false) // tocou para ver logo o fim
  const [aSaltar, setASaltar] = useState(false) // o sapo vai a caminho de um nível
  const [pedraQueBrilha, setPedraQueBrilha] = useState(null)
  // O fogo de artifício da entrada: null, ou quantos segundos dura (os do som)
  const [fogo, setFogo] = useState(null)

  // A música do mundo, em loop, enquanto a página está aberta (respeita o
  // botão de som e o volume da música nas Definições). Com a entrada, só
  // começa com o fogo de artifício (enquanto a ilha cresce e o sapo chega,
  // não há música). Com `null`, o useMusicaPagina não toca nada (só cala a
  // música de fundo).
  const [musicaLigada, setMusicaLigada] = useState(!comEntrada)
  useMusicaPagina(musicaLigada ? (mundo.musica ?? null) : null)

  // As etiquetas dos níveis:
  // - Apresentação (ainda nenhum nível completo, por exemplo na 1.ª vez):
  //   começam completas ao lado das pedras e, ao fim de 3 s, o nome voa para
  //   uma lista à direita; ao lado das pedras fica só o número.
  // - Nas outras vezes: logo assim (números nas pedras e lista à direita).
  const [comApresentacao] = useState(
    () => !progresso || estrelasDosNiveis(progresso, mundo.id).every((e) => e === 0),
  )
  const [etiquetasCompletas, setEtiquetasCompletas] = useState(comApresentacao)

  useEffect(() => {
    if (!etiquetasCompletas || fase !== 'pronto') return
    const relogio = setTimeout(() => setEtiquetasCompletas(false), APRESENTACAO * 1000)
    return () => clearTimeout(relogio)
  }, [etiquetasCompletas, fase])

  // Os valores que o motion anima. Sendo "motion values", mudam o ecrã sem o
  // React voltar a desenhar, e o React nunca os repõe por engano a meio.
  const zoom = useMotionValue(comEntrada ? mundo.zoomInicial : 1)
  const sapoX = useMotionValue(lugarInicial.left)
  const sapoY = useMotionValue(lugarInicial.top)
  const sapoAltura = useMotionValue(lugarInicial.height)
  const pulo = useMotionValue(comEntrada ? '170%' : '0%') // o salto (em % da altura do sapo)
  const sapoVisivel = useMotionValue(comEntrada ? 0 : 1) // escondido enquanto a ilha cresce
  const achatarX = useMotionValue(1)
  const achatarY = useMotionValue(1)

  const pedraAtual = useRef(pedraInicial)
  // A pedra da imagem de costas (ver imagemDeCostas): muda quando aterra
  const [pedraDaImagem, setPedraDaImagem] = useState(pedraInicial)
  // Carrega já a imagem do outro lado, para não piscar na primeira troca
  useEffect(() => {
    if (mundo.mascoteDireita) new Image().src = mundo.mascoteDireita
  }, [mundo.mascoteDireita])
  // Na pedra do início, o sapo está de frente para a criança (se o mundo tiver
  // essa imagem); ao partir para os níveis, vira-se de costas. Nas pedras com
  // `deFrente` (ex.: o nível 10, em frente à casa) também fica de frente.
  const ficaDeFrente = (i) => Boolean(mundo.mascoteFrente) && (i === 0 || Boolean(pedras[i]?.deFrente))
  // Com `chegaDeFrente` (ex.: o Panda), na entrada chega sempre de frente, em qualquer pedra.
  const [deFrente, setDeFrente] = useState(
    ficaDeFrente(pedraInicial) || Boolean(comEntrada && mundo.chegaDeFrente && mundo.mascoteFrente),
  )
  const estaDeFrente = useRef(deFrente)
  const animacoes = useRef([]) // as que estão a correr (para as parar)
  const vez = useRef(0) // muda quando se salta a entrada ou se sai do ecrã: as sequências antigas param

  /** Começa uma animação e lembra-se dela (para a poder parar). */
  function correr(valor, alvo, opcoes) {
    const animacao = animar(valor, alvo, opcoes)
    animacoes.current.push(animacao)
    return animacao
  }

  function pararTudo() {
    animacoes.current.forEach((a) => a.stop())
    animacoes.current = []
  }

  /** O sapo achata e volta à forma normal (ao aterrar). */
  function achatar(duracao) {
    return Promise.all([
      correr(achatarY, [1, 0.78, 1.06, 1], { duration: duracao }),
      correr(achatarX, [1, 1.15, 0.97, 1], { duration: duracao }),
    ])
  }

  // ---------- A entrada ----------
  // A limpeza (o `return` no fim) corre quando se sai do ecrã: as animações
  // param e, a meio de um salto, o nível já não abre.
  useEffect(() => {
    const vezes = vez // (o lint pede uma cópia da ref para usar na limpeza)
    const sair = () => {
      vezes.current++
      pararTudo()
      pararEfeito('fogo')
    }
    if (!comEntrada) return sair
    // Carrega os sons e a música já (a criança acabou de tocar no Sapo), para
    // estarem prontos quando o sapo aterrar: o som do fogo (com a duração
    // conhecida) e a música entram mesmo ao mesmo tempo
    prepararEfeitos()
    prepararMusica(mundo.musica)
    const minhaVez = vezes.current
    const continua = () => minhaVez === vezes.current

    async function entrar() {
      // 1. A ilha começa pequenina no meio e cresce até ao tamanho do palco
      //    (a curva passa um bocadinho do tamanho e volta: um "salto" no fim)
      await correr(zoom, [mundo.zoomInicial, 1], { duration: CRESCER, ease: CURVA_DO_CRESCER })
      if (!continua()) return
      // 2. O sapo salta de baixo do ecrã e aterra na pedra do início
      sapoVisivel.set(1)
      await correr(pulo, ['170%', '-30%', '0%'], { duration: CHEGADA, times: [0, 0.6, 1], ease: ['easeOut', 'easeIn'] })
      if (!continua()) return
      await achatar(SQUASH)
      if (!continua()) return
      // 3. Fogo de artifício no céu (4 s; se o som for mais curto, dura o que
      //    o som durar) e, ao mesmo tempo, as etiquetas aparecem (uma a uma,
      //    ver `variantes` mais abaixo)
      setFogo(Math.min(DURACAO_DO_FOGO, duracaoDoEfeito('fogo') || DURACAO_DO_FOGO))
      tocarEfeito('fogo')
      setFase('pronto')
    }
    entrar()
    return sair
    // Só quando o ecrã abre
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Tocar no ecrã durante a entrada: tudo no sítio final, sem esperar. */
  function saltarEntrada() {
    if (fase !== 'entrada') return
    vez.current++
    pararTudo()
    zoom.set(1)
    pulo.set('0%')
    sapoVisivel.set(1)
    achatarX.set(1)
    achatarY.set(1)
    setFogo(null)
    pararEfeito('fogo')
    setMusicaLigada(true)
    setSaltouAEntrada(true)
    setFase('pronto')
  }

  // Enquanto há fogo de artifício: a música do mundo começa com o fogo, o
  // som do fogo vai baixando no fim (é cortado aos 4 s) e o fogo sai do
  // ecrã quando acaba
  useEffect(() => {
    if (!fogo) return
    const segundos = (s) => Math.max(0, s) * 1000
    const musica = setTimeout(() => setMusicaLigada(true), segundos(MUSICA_DEPOIS_DO_FOGO))
    const baixar = setTimeout(() => pararEfeito('fogo', FADE_DO_FOGO * 1000), segundos(fogo - FADE_DO_FOGO))
    const fim = setTimeout(() => setFogo(null), segundos(fogo))
    return () => {
      clearTimeout(musica)
      clearTimeout(baixar)
      clearTimeout(fim)
    }
  }, [fogo])

  /** O sapo, de frente, vira-se de costas: encolhe de lado, troca a imagem e volta a abrir. */
  async function virarDeCostas(continua) {
    if (!estaDeFrente.current) return
    await correr(achatarX, 0, { duration: VIRAR / 2, ease: 'easeIn' })
    if (!continua()) return
    estaDeFrente.current = false
    setDeFrente(false)
    await correr(achatarX, 1, { duration: VIRAR / 2, ease: 'easeOut' })
  }

  /** O sapo, de costas, vira-se de frente (ao chegar a uma pedra com `deFrente`). */
  async function virarDeFrente(continua) {
    if (estaDeFrente.current || !mundo.mascoteFrente) return
    await correr(achatarX, 0, { duration: VIRAR / 2, ease: 'easeIn' })
    if (!continua()) return
    estaDeFrente.current = true
    setDeFrente(true)
    await correr(achatarX, 1, { duration: VIRAR / 2, ease: 'easeOut' })
  }

  /**
   * O sapo salta de pedra em pedra até à pedra `destino`. Se estiver de
   * frente (na pedra do início), primeiro vira-se de costas; se a pedra de
   * destino tiver `deFrente`, vira-se de frente quando lá chega.
   * `grande`: um salto mais lento e mais alto (o do "Jogar").
   */
  async function saltarAte(destino, continua, grande = false) {
    await virarDeCostas(continua)
    if (!continua()) return
    for (const i of caminhoEntre(pedraAtual.current, destino)) {
      const lugar = lugarDoSapo(pedras[i], mundo.alturaDaMascote)
      const duracao = grande ? SALTO_GRANDE : SALTO
      const opcoes = { duration: duracao, ease: 'easeInOut' }
      await Promise.all([
        correr(sapoX, lugar.left, opcoes),
        correr(sapoY, lugar.top, opcoes),
        correr(sapoAltura, lugar.height, opcoes),
        correr(pulo, ['0%', grande ? '-70%' : '-45%', '0%'], { duration: duracao, times: [0, 0.45, 1], ease: ['easeOut', 'easeIn'] }),
      ])
      if (!continua()) return
      pedraAtual.current = i
      setPedraDaImagem(i)
      await achatar(grande ? SQUASH : 0.18)
      if (!continua()) return
    }
    if (pedras[destino]?.deFrente) await virarDeFrente(continua)
  }

  /** Tocar na etiqueta (ou na pedra) de um nível. */
  async function escolherNivel(nivel, aberto) {
    if (fase !== 'pronto' || aSaltar) return
    if (!aberto) {
      // Fechado: o cadeado abana ("ainda não")
      animar(`[data-cadeado="${nivel.numero}"]`, { rotate: [0, -18, 16, -10, 8, 0] }, { duration: 0.5 })
      return
    }
    prepararEfeitos() // carrega os sons agora, que a criança já tocou no ecrã
    const minhaVez = vez.current
    const continua = () => minhaVez === vez.current
    setASaltar(true)
    setPedraQueBrilha(nivel.numero)
    if (!reduzirMovimento) {
      await esperar(BRILHO_ANTES)
      if (!continua()) return
      await saltarAte(nivel.numero, continua)
      if (!continua()) return
      await esperar(DEPOIS_DE_CHEGAR)
      if (!continua()) return
    }
    navegar(nivel.rota ?? `${mundo.rota}/nivel/${nivel.numero}`)
  }

  /**
   * O "Jogar". Com o sapo na pedra do início, primeiro um pequeno "filme"
   * (cerca de 3 s): pulinho de alegria, vira-se de costas, a pedra do nível 1
   * brilha, salta para lá e entra no jogo. Noutra pedra, entra logo.
   */
  async function jogar() {
    if (fase !== 'pronto' || aSaltar) return
    prepararEfeitos()
    if (pedraAtual.current === 0 && !reduzirMovimento) {
      const minhaVez = vez.current
      const continua = () => minhaVez === vez.current
      setASaltar(true)
      await correr(pulo, ['0%', '-20%', '0%'], { duration: PULINHO, times: [0, 0.45, 1], ease: ['easeOut', 'easeIn'] })
      if (!continua()) return
      await virarDeCostas(continua)
      if (!continua()) return
      setPedraQueBrilha(1)
      await esperar(OLHAR)
      if (!continua()) return
      await saltarAte(1, continua, true)
      if (!continua()) return
      await esperar(ANTES_DE_ENTRAR)
      if (!continua()) return
    }
    navegar(mundo.jogar.rota)
  }

  const estrelas = progresso ? estrelasDosNiveis(progresso, mundo.id) : null
  const dificuldade = progresso ? perfilAtivo(progresso).nivel : null

  // As etiquetas, a dificuldade e o "Jogar" aparecem com mola, um a seguir
  // ao outro (0,1 s entre cada). Se a criança saltou a entrada, aparecem logo.
  const variantes = {
    escondido: { opacity: 0, scale: 0.5 },
    visivel: (ordem) => ({
      opacity: 1,
      scale: 1,
      transition: saltouAEntrada
        ? { duration: 0 }
        : { type: 'spring', stiffness: 320, damping: 16, delay: ordem * 0.1 },
    }),
  }
  const aparecer = (ordem) => ({
    custom: ordem,
    variants: variantes,
    initial: comEntrada ? 'escondido' : false,
    animate: fase === 'pronto' ? 'visivel' : 'escondido',
  })

  /** O voo de uma etiqueta para a lista (a do nível 5 primeiro, a seguir a 4...). */
  const voo = (i) =>
    reduzirMovimento
      ? { duration: 0 }
      : { type: 'spring', stiffness: 170, damping: 22, delay: (mundo.niveis.length - 1 - i) * ENTRE_VOOS }

  /** A etiqueta deste nível fica à esquerda da pedra? (por omissão, à direita) */
  const aEsquerda = (nivel) => nivel.etiqueta.lado === 'esquerda'

  // Os níveis que não existem nesta dificuldade não aparecem no mapa
  const saltados = progresso ? niveisSaltados(progresso, mundo.id) : []
  const niveis = mundo.niveis
    .filter((n) => !saltados.includes(n.numero))
    .map((n) => (progresso ? nivelNaDificuldade(progresso, n) : n))

  const estaAberto = (nivel) => (progresso ? podeJogarNivel(progresso, mundo.id, nivel.numero) : nivel.numero === 1)

  return (
    <EcraEscolha titulo={mundo.titulo} voltar="/mascotes">
      <div ref={ambito} className={styles.palco} onPointerDown={saltarEntrada}>
        {/* A câmara: a ilha, o brilho das pedras e o sapo */}
        <motion.div
          className={styles.camada}
          style={{ scale: zoom, transformOrigin: '50% 50%' }}
        >
          <img className={styles.fundo} src={mundo.fundo} alt="" draggable="false" />

          {pedraQueBrilha !== null && (
            <motion.span
              className={styles.brilho}
              style={{
                left: `${alvoDe(pedras[pedraQueBrilha]).x}%`,
                top: `${alvoDe(pedras[pedraQueBrilha]).y}%`,
                '--tamanho': `${30 * pedras[pedraQueBrilha].fator}cqw`,
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              // Acende e fica a pulsar enquanto o sapo vai a caminho
              animate={{ opacity: [1, 0.6, 1], scale: [1, 1.12, 1] }}
              transition={{ duration: 0.8, ease: 'easeInOut', repeat: Infinity }}
              aria-hidden="true"
            />
          )}

          {/* O sapo: o fundo da imagem fica no ponto da pedra (os pés em cima dela) */}
          <motion.div className={styles.sapo} style={{ left: sapoX, top: sapoY, height: sapoAltura }}>
            <motion.img
              className={styles.sapoImagem}
              src={deFrente ? mundo.mascoteFrente : imagemDeCostas(mundo, pedras[pedraDaImagem])}
              alt={mundo.nomeMascote}
              draggable="false"
              style={{ y: pulo, scaleX: achatarX, scaleY: achatarY, opacity: sapoVisivel }}
            />
          </motion.div>
        </motion.div>

        {/* O fogo de artifício da entrada (por cima da ilha, sem apanhar toques) */}
        {fogo && <FogoDeArtificio duracao={fogo} />}

        {/* Os níveis. Cada pedra pode ser tocada e tem ao lado:
            - na apresentação: a etiqueta completa (número + nome do mini-jogo);
            - depois: só o número, encostado à pedra (`marcador` no mapa.js),
              e as etiquetas completas numa lista à direita, todas da mesma largura.
            A etiqueta completa e a da lista têm o mesmo `layoutId`: quando uma
            desaparece e a outra aparece, o motion faz a etiqueta voar de um
            sítio para o outro. */}
        <nav aria-label="Níveis">
          {niveis.map((nivel, i) => {
            const aberto = estaAberto(nivel)
            const tocar = () => escolherNivel(nivel, aberto)
            const junto = { left: `${nivel.etiqueta.x}%`, top: `${nivel.etiqueta.y}%` }
            return (
              <div key={nivel.numero}>
                {/* A pedra (invisível, por cima da pedra da imagem): um alvo grande para tocar */}
                <button
                  type="button"
                  className={styles.pedra}
                  style={{ left: `${alvoDe(nivel).x}%`, top: `${alvoDe(nivel).y}%`, '--tamanho': `${24 * nivel.fator}cqw` }}
                  onClick={tocar}
                  tabIndex={-1}
                  aria-hidden="true"
                />
                {etiquetasCompletas ? (
                  <Etiqueta
                    nivel={nivel}
                    aberto={aberto}
                    comNome
                    className={`${styles.naPedra} ${aEsquerda(nivel) ? styles.aEsquerda : ''}`}
                    style={junto}
                    onClick={tocar}
                    layoutId={`etiqueta-${mundo.id}-${nivel.numero}`}
                    transition={{ layout: voo(i) }}
                    whileTap={aberto && !aSaltar ? { scale: 0.92 } : undefined}
                    {...aparecer(i)}
                  />
                ) : (
                  // Só o número, encostado à pedra (o nome está na lista)
                  <Etiqueta
                    nivel={nivel}
                    aberto={aberto}
                    className={styles.marcador}
                    style={{ left: `${nivel.marcador.x}%`, top: `${nivel.marcador.y}%`, ...ladoDoMarcador(nivel) }}
                    onClick={tocar}
                    tabIndex={-1}
                    aria-hidden="true"
                    whileTap={aberto && !aSaltar ? { scale: 0.9 } : undefined}
                    {...(comApresentacao
                      ? // acabou a apresentação: o número aparece quando o nome sai
                        {
                          initial: { opacity: 0, scale: 0.3 },
                          animate: { opacity: 1, scale: 1 },
                          transition: reduzirMovimento
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 320, damping: 16, delay: 0.2 + i * ENTRE_VOOS },
                        }
                      : aparecer(i))}
                  />
                )}
              </div>
            )
          })}
        </nav>

        {/* A lista das etiquetas, alinhada à direita: o nível 5 em cima e o 1 em
            baixo; por baixo delas, as estrelas do nível (na mesma coluna, para
            nunca ficarem por cima das etiquetas, seja qual for o ecrã) */}
        {/* Com muitos níveis (ex.: os 10 da Ilha do Sapo), a lista fica mais apertada */}
        <div className={`${styles.lista} ${mundo.niveis.length > 6 ? styles.listaComprida : ''}`}>
          {!etiquetasCompletas &&
            [...niveis].reverse().map((nivel, k) => {
              const i = niveis.length - 1 - k
              const aberto = estaAberto(nivel)
              return (
                <Etiqueta
                  key={nivel.numero}
                  nivel={nivel}
                  aberto={aberto}
                  comNome
                  className={styles.naLista}
                  onClick={() => escolherNivel(nivel, aberto)}
                  layoutId={`etiqueta-${mundo.id}-${nivel.numero}`}
                  transition={{ layout: voo(i) }}
                  whileTap={aberto && !aSaltar ? { scale: 0.92 } : undefined}
                  // Depois da apresentação chega a voar (layoutId); senão, aparece com as outras
                  {...(comApresentacao ? { initial: false } : aparecer(i))}
                />
              )
            })}

          {/* As estrelas do nível em que a criança está (ex.: ⭐ 30 / 100). Com
              `layout`, desce com suavidade quando as etiquetas chegam à lista */}
          {/* Só depois de começar (na 1.ª vez, ou com o progresso apagado, não aparece) */}
          {estrelas?.some((e) => e > 0) && (
            <motion.div className={styles.pontos} layout="position" {...aparecer(mundo.niveis.length)}>
            <span className={styles.pontosEstrela} aria-hidden="true">
              ⭐
            </span>
            <span className={styles.pontosNumero}>
              {Math.min(estrelas[ultimoComecado(estrelas) - 1], ESTRELAS_PARA_PASSAR)}
              <small> / {ESTRELAS_PARA_PASSAR}</small>
            </span>
            <span className={styles.pontosNivel}>Nível {ultimoComecado(estrelas)}</span>
            </motion.div>
          )}
        </div>

        {/* A dificuldade (Fácil, Médio, Difícil), em cima à esquerda, por cima
            das nuvens: os mesmos cartões do resto do jogo. A escolhida fica dourada. */}
        <div className={styles.dificuldades} role="group" aria-label="Dificuldade">
          {NIVEIS.map(({ id, nome }, i) => {
            const escolhida = id === dificuldade
            return (
              <motion.button
                key={id}
                type="button"
                className={`${styles.dificuldade} ${escolhida ? styles.escolhida : ''}`}
                onClick={() => mudarProgresso((p) => escolherDificuldade(p, id))}
                aria-pressed={escolhida}
                whileTap={{ scale: 0.92 }}
                {...aparecer(mundo.niveis.length + i)}
              >
                <IconeNivel nivel={id} className={styles.dificuldadeIcone} />
                <span className={styles.dificuldadeNome}>{nome}</span>
              </motion.button>
            )
          })}
        </div>

        {/* O botão verde "Jogar": os jogos deste mundo (ex.: Matemática e Lógica).
            Pulsa para a criança o ver (sem pulsar com "reduzir movimento"). */}
        {mundo.jogar && (
          <motion.div className={styles.jogarSitio} {...aparecer(mundo.niveis.length + NIVEIS.length)}>
            <button type="button" className={styles.jogar} onClick={jogar}>
              <span className={styles.jogarSeta} aria-hidden="true">
                ▶
              </span>
              Jogar
            </button>
          </motion.div>
        )}
      </div>
    </EcraEscolha>
  )
}

/**
 * De que lado da pedra fica a bolinha do número (para, no telemóvel, se
 * afastar um pouco mais dela): --afastar-x -1 = à esquerda, 1 = à direita;
 * --afastar-y -1 = por cima (ex.: a do 10, em cima da casa).
 */
function ladoDoMarcador(nivel) {
  const alvo = alvoDe(nivel)
  const emCima = nivel.marcador.y < alvo.y - 5
  return {
    '--afastar-x': emCima ? 0 : nivel.marcador.x < alvo.x ? -1 : 1,
    '--afastar-y': emCima ? -1 : 0,
  }
}

/**
 * Uma etiqueta de um nível: a bolinha com o número (na cor da pedra) e,
 * com `comNome`, o nome do mini-jogo. Fechado: mais clara e com 🔒.
 * As outras props (className, style, onClick, layoutId, animações...)
 * passam para o botão do motion.
 */
function Etiqueta({ nivel, aberto, comNome = false, className = '', style, ...resto }) {
  return (
    <motion.button
      type="button"
      className={`${styles.etiqueta} ${aberto ? '' : styles.fechada} ${className}`}
      style={{ ...style, '--cor': nivel.cor }}
      aria-label={`Nível ${nivel.numero}: ${nivel.nome}${aberto ? '' : ', fechado'}`}
      {...resto}
    >
      <span className={styles.numero} aria-hidden="true">
        {nivel.numero}
      </span>
      {comNome && (
        <>
          <span className={styles.nome} aria-hidden="true">
            {nivel.nome}
          </span>
          {!aberto && (
            <span className={styles.cadeado} data-cadeado={nivel.numero} aria-hidden="true">
              🔒
            </span>
          )}
        </>
      )}
    </motion.button>
  )
}

export default MapaMundo
