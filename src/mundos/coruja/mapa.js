// ============================================================
// O mapa da Vila da Coruja: 9 edifícios (casas, bombeiros, polícia, centro
// de saúde, igreja) e a torre de pedra. Em cada nível a Coruja está pousada
// no telhado de um edifício; no 10 (o desafio final), na igreja. O
// ecrã é o mesmo para todos os mundos (comum/componentes/mapaMundo/); o que
// quer dizer cada campo está explicado em mundos/sapo/mapa.js.
//
// Posições em % do palco 16:9 (x, y: os pés da Coruja, em cima do telhado).
// Afinadas sobrepondo a Coruja ao fundo: não mexer sem voltar a ver.
// - jogos: 'detetive' (o Detetive das Profissões), 'puzzle', 'legendas', 'revestimento' (Qual é a minha família?) ou 'memoria' (a Memória da Tartaruga, ligada no App.jsx). Lista vazia: abre o ecrã 🚧.
// ============================================================
import fundo from './imagens/fundo_coruja.webp'
import coruja from './imagens/coruja_sentada.webp'
import musica from './sons/musica-detetive.m4a'

/** Os níveis que ainda não têm jogo (abrem o ecrã 🚧). */
const EM_BREVE = { nome: 'Em breve', jogos: [] }

export const MAPA_CORUJA = {
  id: 'coruja', // o id da mascote no config.js (é onde ficam guardadas as estrelas)
  titulo: 'Vila da Coruja',
  rota: '/mundo/coruja',
  fundo, // 1920×1080
  // Só há a Coruja de frente: está sempre virada para a criança
  mascote: coruja,
  mascoteFrente: coruja,
  chegaDeFrente: true,
  musica,
  nomeMascote: 'Coruja',

  /** Altura da Coruja no início (no caminho, em baixo), em % da altura do palco. */
  alturaDaMascote: 13,

  /** Na entrada, a vila começa com este tamanho e cresce até ao palco todo. */
  zoomInicial: 0.15,

  /** O começo do caminho de pedra, em baixo. */
  inicio: { x: 45, y: 95, fator: 1 },

  /**
   * Os telhados, de baixo para cima, aos ziguezagues: casa do telhado
   * vermelho, bombeiros, casa verde, polícia, casa amarela, centro de saúde,
   * casa roxa, casa cor de pêssego, torre de pedra e, no 10, a igreja.
   * Os edifícios mais longe são mais pequenos (fator).
   */
  niveis: [
    {
      numero: 1, nome: 'Detetive das profissões', jogos: ['detetive'], cor: '#f07c1b',
      x: 26, y: 70.6, fator: 0.85, // a casa do telhado vermelho, em baixo
      etiqueta: { x: 32.5, y: 66.5 },
      marcador: { x: 33.5, y: 66.5 },
    },
    {
      numero: 2, nome: 'Puzzle', jogos: ['puzzle'], cor: '#4a90e2',
      x: 64, y: 71, fator: 0.77, // os bombeiros (à esquerda do sino)
      etiqueta: { lado: 'esquerda', x: 61, y: 65 },
      marcador: { x: 60, y: 65 },
    },
    {
      numero: 3, nome: 'Legendas', jogos: ['legendas'], cor: '#3fa34d',
      x: 38, y: 52.8, fator: 0.69, // a casa verde
      etiqueta: { x: 41, y: 48 },
      marcador: { x: 42, y: 48 },
    },
    {
      numero: 4, nome: 'Memória', jogos: ['memoria'], cor: '#e5483f',
      x: 68.5, y: 46.5, fator: 0.62, // a polícia
      etiqueta: { lado: 'esquerda', x: 65.5, y: 42 },
      marcador: { x: 65, y: 42 },
    },
    {
      numero: 5, nome: 'Qual é a minha família?', jogos: ['revestimento'], cor: '#9b6ad6',
      x: 27.5, y: 36.8, fator: 0.58, // a casa amarela
      etiqueta: { lado: 'esquerda', x: 24.5, y: 32.5 },
      marcador: { x: 24, y: 32.5 },
    },
    {
      numero: 6, ...EM_BREVE, cor: '#f2b01e',
      x: 58.5, y: 38.5, fator: 0.54, // o centro de saúde
      etiqueta: { lado: 'esquerda', x: 56, y: 34 },
      marcador: { x: 55.5, y: 35 },
    },
    {
      numero: 7, ...EM_BREVE, cor: '#f28bb0',
      x: 37, y: 30.5, fator: 0.5, // a casa roxa
      etiqueta: { lado: 'esquerda', x: 34.5, y: 27 },
      marcador: { x: 34, y: 27 },
    },
    {
      numero: 8, ...EM_BREVE, cor: '#4cc9c0',
      x: 48, y: 27.3, fator: 0.46, // a casa cor de pêssego
      etiqueta: { x: 50.5, y: 24 },
      marcador: { x: 51, y: 24 },
    },
    {
      numero: 9, ...EM_BREVE, cor: '#a8d95a',
      x: 70.8, y: 26, fator: 0.42, // a torre de pedra
      etiqueta: { x: 73, y: 23 },
      marcador: { x: 73.5, y: 22 },
    },
    // O desafio final, na igreja
    {
      numero: 10, nome: 'Desafio final 🏆', jogos: [], cor: '#f5b82e',
      x: 57.3, y: 23, fator: 0.38,
      etiqueta: { x: 58.5, y: 15.5 },
      marcador: { x: 57.3, y: 15.5 },
    },
  ],

  /** O botão verde "Jogar": os jogos do nível atual. */
  jogar: { rota: '/detetive' },
}
