// ============================================================
// O mapa da Ilha do Sapo: tudo o que o ecrã do mundo precisa de saber.
// O ecrã é o mesmo para os 4 mundos (comum/componentes/mapaMundo/);
// cada mundo só tem um ficheiro destes.
//
// Posições em % do palco 16:9: x a contar da esquerda, y a contar de cima.
// Para afinar, basta mudar os números aqui. Cada pedra tem:
// - x, y: o ponto onde o sapo põe os pés (mais ou menos o meio da pedra)
// - fator: o tamanho do sapo nesta pedra (1 = alturaDaMascote; as pedras
//   lá de cima estão mais longe, por isso o sapo fica mais pequeno)
// Cada nível tem ainda:
// - numero, nome (o mini-jogo) e cor (a cor da pedra, para a etiqueta)
// - etiqueta: onde fica a etiqueta completa (número + nome) na apresentação
//   (até haver um nível completo; ao fim de 3 s voa para a lista à direita).
//   Sem `lado` (à direita): x = onde começa e cresce para a direita. Com
//   lado: 'esquerda': x = onde acaba (cresce para a esquerda). y = a altura
//   do meio. As pedras de cima estão muito juntas, por isso as etiquetas
//   sobem em escada, com 10,5% de altura entre elas (menos e tapam-se no
//   telemóvel).
// - marcador: o centro da bolinha com o número, encostada à pedra, que fica
//   depois da apresentação. As pedras de cima estão muito juntas: se
//   aproximares as bolinhas, tocam-se no telemóvel. Não podem ir além de
//   x ≈ 66 (a lista).
// - jogos: os jogos da Matemática deste nível (se forem vários, intercalam-se
//   ao calhas): 'puzzle' (um bocado de uma imagem em peças), 'encontrar' (os
//   números escondidos nos pedaços de uma imagem), 'sequenciasIcones' (as
//   sequências só com desenhos), 'ordenar' (pôr os números por ordem no
//   tabuleiro de madeira), 'ligarQuantidades' (ligar cada número à sua
//   quantidade, sem contas), 'balanca', 'juntarContas' (as peças de lego:
//   cada conta encaixa na sua quantidade), 'cartao' (o Cartão das contas),
//   'casinha' (as contas nas bolas da Casinha dos números). Há também
//   'sequencias', 'logica', 'ligar', 'juntar' e 'quantidades'. No Fácil, o
//   cartão e a casinha têm contas muito fáceis (só de mais, até 5).
//   Lista vazia enquanto o nível não tem jogo (abre 🚧).
// - rondas (opcional): quantas perguntas tem um jogo deste nível (sem
//   isto, 5). O nível 10 é o desafio final: todos os jogos, em 8 rondas, e
//   no fim o troféu. Tocar no nível abre a Matemática com estes jogos; o
//   "Jogar" abre o nível atual. Ver JogosDaIlha.jsx.
// ============================================================
import fundo from './imagens/fundo_mundo_10.webp'
import mascoteFrente from '../../comum/imagens/mascotes/sapo.webp'
import mascote from './imagens/sapo_costas.webp'
import musica from './sons/musica-matematica.m4a'

/** Os níveis, do 1 (em baixo, perto da água) ao 10 (a casa, lá em cima): o nome e os jogos. */
const NIVEIS = [
  { nome: 'Puzzle', jogos: ['puzzle'] },
  { nome: 'Encontra os números', jogos: ['encontrar'] },
  { nome: 'Sequências de desenhos', jogos: ['sequenciasIcones'] },
  { nome: 'Sequências de números', jogos: ['ordenar'] },
  { nome: 'Liga as colunas', jogos: ['ligarQuantidades'] },
  { nome: 'Balança das contas', jogos: ['balanca'] },
  { nome: 'Legos das contas', jogos: ['juntarContas'] },
  { nome: 'Cartão das contas', jogos: ['cartao'] },
  { nome: 'Contas nas bolas', jogos: ['casinha'] },
]
/** O 10, o desafio final: todos os jogos dos outros níveis juntos. */
const TODOS_OS_JOGOS = NIVEIS.flatMap((n) => n.jogos)

export const MAPA_SAPO = {
  id: 'sapo', // o id da mascote no config.js (é onde ficam guardadas as estrelas)
  titulo: 'Ilha do Sapo',
  rota: '/mundo/sapo',
  fundo, // 1920×1080 (o original está em imagens-originais/ilha_10_pedras.jpg)
  mascote, // o sapo de costas (fundo transparente)
  // O sapo de frente (fundo transparente): na pedra do início, a olhar para a
  // criança; ao partir para os níveis vira-se de costas. Opcional nos outros mundos.
  mascoteFrente,
  musica, // toca em loop enquanto o mapa está aberto (a mesma do jogo de Matemática)
  nomeMascote: 'Sapo',

  /** Altura do sapo na pedra do início, em % da altura do palco. */
  alturaDaMascote: 30,

  /** Na entrada, a ilha começa com este tamanho (0,15 = 15%) e cresce até ao palco todo. */
  zoomInicial: 0.15,

  /** A pedra azul grande, na água: onde o sapo aterra quando chega. */
  inicio: { x: 49.3, y: 81, fator: 1 },

  /**
   * Do nível 1 (a pedra verde, em baixo) ao 9 (a pedra amarela clara, lá em
   * cima), pela ordem do caminho; o 10 é a casa. As bolinhas do 1 ao 3, do 8 e
   * do 9 ficam à esquerda da sua pedra, as do 4 ao 7 à direita, e a do 10 por
   * cima da casa.
   */
  niveis: [
    {
      numero: 1, ...NIVEIS[0], cor: '#7fcf8a', x: 53.3, y: 69.5, fator: 0.9,
      etiqueta: { lado: 'esquerda', x: 39, y: 72 },
      marcador: { x: 38, y: 70 },
    },
    {
      numero: 2, ...NIVEIS[1], cor: '#f4cf3a', x: 40.8, y: 62, fator: 0.8,
      etiqueta: { lado: 'esquerda', x: 30, y: 64 },
      marcador: { x: 28.5, y: 63 },
    },
    {
      numero: 3, ...NIVEIS[2], cor: '#e5574a', x: 38.5, y: 54, fator: 0.7,
      etiqueta: { lado: 'esquerda', x: 30, y: 56 },
      marcador: { x: 28.5, y: 54.5 },
    },
    {
      numero: 4, ...NIVEIS[3], cor: '#f28bb0', x: 47.1, y: 47, fator: 0.6,
      etiqueta: { x: 56, y: 50.5 },
      marcador: { x: 53.5, y: 53 },
    },
    {
      numero: 5, ...NIVEIS[4], cor: '#9b6ad6', x: 51.3, y: 43.5, fator: 0.53,
      etiqueta: { x: 59.5, y: 42 },
      marcador: { x: 59, y: 47 },
    },
    {
      numero: 6, ...NIVEIS[5], cor: '#4cc9c0', x: 56.2, y: 39.5, fator: 0.47,
      etiqueta: { x: 61, y: 37.5 },
      marcador: { x: 63.5, y: 38.5 },
    },
    {
      numero: 7, ...NIVEIS[6], cor: '#a8e27a', x: 54.9, y: 35.2, fator: 0.42,
      etiqueta: { x: 60, y: 35.5 },
      marcador: { x: 60.5, y: 31 },
    },
    {
      numero: 8, ...NIVEIS[7], cor: '#f2d04a', x: 47.6, y: 31.5, fator: 0.38,
      etiqueta: { lado: 'esquerda', x: 43, y: 29 },
      marcador: { x: 42, y: 32 },
    },
    {
      numero: 9, ...NIVEIS[8], cor: '#f0dc8a', x: 44.4, y: 26.6, fator: 0.34,
      etiqueta: { lado: 'esquerda', x: 40.5, y: 21 },
      marcador: { x: 39.5, y: 25 },
    },
    {
      // deFrente: em frente à casa, o sapo vira-se para a criança (com a imagem de frente)
      numero: 10, nome: 'Desafio final 🏆', jogos: TODOS_OS_JOGOS, rondas: 8, cor: '#f5b82e', x: 55.5, y: 26, fator: 0.4, deFrente: true,
      etiqueta: { x: 50, y: 8 },
      marcador: { x: 52.5, y: 14 },
    },
  ],

  /** O botão verde "Jogar": os jogos do nível atual. */
  jogar: { rota: '/matematica' },
}
