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
//   depois da apresentação. Os do 3 e do 4 estão perto: se os aproximares
//   mais, tocam-se no telemóvel. Não podem ir além de x ≈ 66 (a lista).
// - jogos: os jogos da Matemática deste nível, que se intercalam ao calhas:
//   'balanca', 'cartao' (o Cartão das contas), 'casinha' (a Casinha dos
//   números), 'logica', 'sequencias' (a lógica com padrões de grupos, ex.:
//   2 azuis | 1 verde | 3 amarelos), 'ordenar' (pôr os números por ordem
//   no tabuleiro de madeira), 'puzzle' (um bocado da imagem da ilha em
//   3, 4 ou 6 peças), 'encontrar' (os números escondidos nos pedaços de uma
//   imagem), 'ligar' (ligar cada número à sua quantidade, de uma coluna
//   para a outra), 'juntar' (encaixar a peça de cada número na da sua
//   quantidade) ou 'quantidades'. O cartão e a casinha não saem no Fácil.
//   Lista vazia enquanto o nível não tem jogo (abre 🚧).
// - rondas (opcional): quantas perguntas tem um jogo deste nível (sem
//   isto, 5). O nível 5 é o desafio final: todos os jogos, em 8 rondas. Tocar no nível abre
//   a Matemática com estes jogos; o "Jogar" mistura os jogos de todos os
//   níveis abertos. Ver JogosDaIlha.jsx.
// ============================================================
import fundo from './imagens/fundo_mundo.webp'
import mascoteFrente from '../../comum/imagens/mascotes/sapo.webp'
import mascote from './imagens/sapo_costas.webp'
import musica from './sons/musica-matematica.m4a'

/** Os jogos de cada nível (o 5, o desafio final, junta-os todos). */
const JOGOS_DO_NIVEL = {
  1: ['sequencias', 'ordenar', 'puzzle'],
  2: ['balanca', 'cartao', 'casinha'],
  3: ['encontrar'],
  4: ['ligar', 'juntar'],
}

export const MAPA_SAPO = {
  id: 'sapo', // o id da mascote no config.js (é onde ficam guardadas as estrelas)
  titulo: 'Ilha do Sapo',
  rota: '/mundo/sapo',
  fundo, // 1920×1080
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
  inicio: { x: 49.8, y: 79, fator: 1 },

  /** Do nível 1 (em baixo) ao 5 (perto da casa), pela ordem do caminho. */
  niveis: [
    {
      numero: 1, nome: 'Sequências', cor: '#8fd8a0', x: 43, y: 63.5, fator: 0.82, jogos: JOGOS_DO_NIVEL[1],
      etiqueta: { lado: 'esquerda', x: 33, y: 64 },
      marcador: { x: 32.5, y: 64 },
    },
    {
      numero: 2, nome: 'Balança das contas', cor: '#f4cf3a', x: 41.5, y: 53.5, fator: 0.66, jogos: JOGOS_DO_NIVEL[2],
      etiqueta: { lado: 'esquerda', x: 34, y: 53.5 },
      marcador: { x: 33.5, y: 50.5 },
    },
    {
      numero: 3, nome: 'Encontra os números', cor: '#f08b3e', x: 52.5, y: 44.5, fator: 0.53, jogos: JOGOS_DO_NIVEL[3],
      etiqueta: { x: 60, y: 45 },
      marcador: { x: 59.5, y: 45 },
    },
    {
      numero: 4, nome: 'Liga as colunas', cor: '#f2877a', x: 56.5, y: 38, fator: 0.44, jogos: JOGOS_DO_NIVEL[4],
      etiqueta: { x: 62, y: 34.5 },
      marcador: { x: 63.5, y: 37.5 },
    },
    {
      numero: 5, nome: 'Desafio final', cor: '#e0473f', x: 48.5, y: 32.5, fator: 0.37, jogos: Object.values(JOGOS_DO_NIVEL).flat(), rondas: 8,
      etiqueta: { lado: 'esquerda', x: 42, y: 31 },
      marcador: { x: 42.5, y: 31 },
    },
  ],

  /** O botão verde "Jogar": os jogos de Matemática e Lógica dos níveis abertos. */
  jogar: { rota: '/matematica' },
}
