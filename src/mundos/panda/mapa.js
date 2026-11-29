// ============================================================
// O mapa da Floresta do Panda: 10 canteiros de flores e a casinha (10 níveis).
// O ecrã é o mesmo para todos os mundos (comum/componentes/mapaMundo/); o
// que quer dizer cada campo está explicado em mundos/sapo/mapa.js.
//
// Posições em % do palco 16:9. Só no mundo do Panda:
// - x, y: os pés do Panda, no caminho de terra, ao lado do canteiro (na
//   imagem, o corpo está um pouco à direita do meio, por causa do regador)
// - alvo: o centro do canteiro (é aí que se toca, e é aí que brilha)
// - jogos: 'letras' (o puzzle da palavra: achar as peças que faltam), 'sopa' (a sopa de letras),
//   'caixa' (a caixa das palavras) e
//   'silabas' (contar as sílabas), 'frases' (completar a frase), 'ordena' (pôr as
//   palavras da frase por ordem), 'plural' (plural ou singular), 'genero' (masculino e
//   feminino) e 'cruzadas' (palavras cruzadas). As 'frases' e os últimos 3 não existem no Fácil. Lista vazia: abre o ecrã 🚧.
// ============================================================
import fundo from './imagens/fundo_mundo_10.webp'
import mascoteFrente from '../../comum/imagens/mascotes/panda.webp'
import mascote from './imagens/panda_costas.webp'
import mascoteDireita from './imagens/panda_costas_direita.webp'
import musica from './sons/musica-portugues.m4a'

export const MAPA_PANDA = {
  id: 'panda', // o id da mascote no config.js (e os níveis que não existem no Fácil: niveisSaltados)
  titulo: 'Floresta do Panda',
  rota: '/mundo/panda',
  fundo,
  mascote, // o Panda de costas, com o regador na mão esquerda
  // Com o regador na mão direita: quando o canteiro do nível fica à direita dele (os níveis pares)
  mascoteDireita,
  mascoteFrente,
  chegaDeFrente: true, // ao chegar à página, está sempre virado para a criança
  musica,
  nomeMascote: 'Panda',

  /** Altura do Panda no início do caminho, em % da altura do palco. */
  alturaDaMascote: 34,

  /** Na entrada, a floresta começa com este tamanho e cresce até ao palco todo. */
  zoomInicial: 0.15,

  /** O começo do caminho de terra, em baixo. */
  inicio: { x: 50.5, y: 94, fator: 1 },

  niveis: [
    {
      numero: 1, nome: 'Encontra a letra', jogos: ['letras'], cor: '#3f83e0',
      x: 44, y: 87, fator: 0.88,
      alvo: { x: 25.6, y: 83 },
      etiqueta: { lado: 'esquerda', x: 36, y: 78 },
      marcador: { x: 38.5, y: 86 },
    },
    {
      numero: 2, nome: 'Sopa de letras', jogos: ['sopa'], cor: '#f4c52e',
      x: 48.3, y: 71, fator: 0.72,
      alvo: { x: 63, y: 66 },
      etiqueta: { x: 70, y: 68 },
      marcador: { x: 74, y: 68 },
    },
    {
      numero: 3, nome: 'Caixa das palavras', jogos: ['caixa'], cor: '#3fa34d',
      x: 39.8, y: 61.5, fator: 0.62,
      alvo: { x: 27, y: 56 },
      etiqueta: { lado: 'esquerda', x: 20, y: 58 },
      marcador: { x: 17, y: 57 },
    },
    {
      numero: 4, nome: 'Conta as sílabas', jogos: ['silabas'], cor: '#e5483f',
      x: 45, y: 55, fator: 0.55,
      alvo: { x: 57.8, y: 52 },
      etiqueta: { x: 64, y: 56 },
      marcador: { x: 67.5, y: 54 },
    },
    {
      numero: 5, nome: 'Completa a frase', jogos: ['frases'], cor: '#8e5bd0',
      x: 48.5, y: 47.5, fator: 0.47,
      alvo: { x: 40.3, y: 42 },
      etiqueta: { lado: 'esquerda', x: 33, y: 46 },
      marcador: { x: 31, y: 44 },
    },
    {
      numero: 6, nome: 'Ordena a frase', jogos: ['ordena'], cor: '#f07c1b',
      x: 54.2, y: 42.5, fator: 0.42,
      alvo: { x: 63.5, y: 38.5 },
      etiqueta: { x: 68, y: 44 },
      marcador: { x: 72, y: 40 },
    },
    {
      numero: 7, nome: 'Plural ou singular', jogos: ['plural'], cor: '#f28bb0',
      x: 42.3, y: 37, fator: 0.38,
      alvo: { x: 33.8, y: 33.5 },
      etiqueta: { lado: 'esquerda', x: 36, y: 36 },
      marcador: { x: 26, y: 35 },
    },
    {
      numero: 8, nome: 'Masculino e feminino', jogos: ['genero'], cor: '#f2b01e',
      x: 46, y: 33, fator: 0.35,
      alvo: { x: 56, y: 30.5 },
      etiqueta: { x: 62, y: 33 },
      marcador: { x: 64.5, y: 30 },
    },
    {
      numero: 9, nome: 'Palavras cruzadas', jogos: ['cruzadas'], cor: '#a8d95a',
      x: 46, y: 28, fator: 0.32,
      alvo: { x: 41.6, y: 23.5 },
      etiqueta: { lado: 'esquerda', x: 36, y: 25 },
      marcador: { x: 34, y: 24.5 },
    },
    // O desafio final: todos os jogos e o troféu; o Panda fica de frente, ao lado do canteiro
    {
      numero: 10, nome: 'Desafio final 🏆', jogos: ['letras', 'sopa', 'caixa', 'silabas', 'frases', 'ordena', 'plural', 'genero', 'cruzadas'], rondas: 8, cor: '#7cc04a',
      x: 54, y: 25.4, fator: 0.31, deFrente: true,
      alvo: { x: 61, y: 23.5 },
      etiqueta: { x: 64, y: 23 },
      marcador: { x: 61, y: 16.5 },
    },
  ],

  /** O botão verde "Jogar": os jogos do nível atual. */
  jogar: { rota: '/portugues' },
}
