// ============================================================
// Regras do jogo "Qual é a minha família?" (Vila da Coruja, nível 5): os cartões dos
// animais vão para o grupo do que lhes cobre o corpo (pelo, penas, escamas
// ou pele nua). Funções puras, com testes ao lado.
// ============================================================
import { baralhar } from '../../../../../comum/sorteio/baralho'

/** Os grupos, pela ordem em que entram (o Fácil só tem os 2 primeiros). */
export const GRUPOS = [
  { id: 'pelo', nome: 'Pelo' },
  { id: 'penas', nome: 'Penas' },
  { id: 'escamas', nome: 'Escamas' },
  { id: 'pele', nome: 'Pele nua' },
]

/**
 * Os animais de cada grupo (o id é o nome da imagem: em imagens/puzzle/ ou
 * imagens/animais/). Só animais sem dúvidas: o elefante, o hipopótamo, o
 * rinoceronte, a tartaruga e o caracol (tem concha) ficam de fora.
 */
export const ANIMAIS = {
  pelo: ['leao', 'tigre', 'girafa', 'zebra', 'panda', 'urso', 'macaco', 'cao', 'gato', 'coelho', 'cavalo', 'vaca', 'ovelha', 'lobo'],
  penas: ['pato', 'pinguim', 'coruja', 'galinha', 'papagaio', 'aguia', 'avestruz', 'flamingo'],
  escamas: ['peixe', 'cobra', 'lagarto', 'crocodilo', 'camaleao', 'iguana'],
  pele: ['sapo', 'ra', 'salamandra', 'tritao', 'minhoca'],
}

/** O nome de cada animal (aparece por cima do cartão). */
export const NOMES = {
  leao: 'Leão', tigre: 'Tigre', girafa: 'Girafa', zebra: 'Zebra', panda: 'Panda', urso: 'Urso',
  macaco: 'Macaco', cao: 'Cão', gato: 'Gato', coelho: 'Coelho', cavalo: 'Cavalo', vaca: 'Vaca',
  ovelha: 'Ovelha', lobo: 'Lobo', pato: 'Pato', pinguim: 'Pinguim', coruja: 'Coruja', galinha: 'Galinha',
  papagaio: 'Papagaio', aguia: 'Águia', avestruz: 'Avestruz', flamingo: 'Flamingo', peixe: 'Peixe',
  cobra: 'Cobra', lagarto: 'Lagarto', crocodilo: 'Crocodilo', camaleao: 'Camaleão', iguana: 'Iguana',
  sapo: 'Sapo', ra: 'Rã', salamandra: 'Salamandra', tritao: 'Tritão', minhoca: 'Minhoca',
}

/**
 * As cores dos telhados das casinhas (imagens/casinha_<janelas>_<cor>.webp):
 * em cada tabuleiro, cada casinha sai com uma cor diferente.
 */
export const TELHADOS = ['roxo', 'azul', 'verde', 'vermelho']

/** Quantos tabuleiros tem um jogo (cada um conta como uma pergunta). */
export const RONDAS = 5

/**
 * Por nível: os grupos de cada tabuleiro e quantos animais em cada grupo.
 * No Difícil há os 4 grupos, mas só 3 de cada vez (para caberem no ecrã):
 * a cada tabuleiro um troca com o que ficou de fora.
 * `exemplos` (Fácil): cada casinha mostra outro animal do grupo, entre as
 * janelas, para a criança comparar.
 */
export const NIVEIS = {
  '3-4': { grupos: [['pelo', 'penas']], porGrupo: 2, exemplos: true },
  '5-6': { grupos: [['pelo', 'escamas', 'penas']], porGrupo: 2 },
  '7-8': {
    grupos: [
      ['pelo', 'escamas', 'penas'],
      ['pelo', 'pele', 'penas'],
      ['escamas', 'pele', 'penas'],
      ['escamas', 'pele', 'pelo'],
    ],
    porGrupo: 3,
  },
}

const MAXIMO_RECENTES = 24

/**
 * Um tabuleiro: { grupos, animais: [{ id, grupo }] baralhados, exemplos, recentes }.
 * `exemplos` = { grupo: id } (só no Fácil; senão {}): um animal do grupo que
 * não está nos cartões.
 * `vez` = quantos tabuleiros já houve (escolhe os grupos, no Difícil).
 * Em cada grupo saem primeiro os animais que não saíram há pouco: nunca se
 * repete um animal do tabuleiro anterior.
 */
export function criarRonda(escalao, recentes = [], aleatorio = Math.random, vez = 0) {
  const { grupos, porGrupo } = NIVEIS[escalao] ?? NIVEIS['3-4']
  const usados = grupos[vez % grupos.length].map((id) => GRUPOS.find((g) => g.id === id))
  const animais = usados.flatMap((grupo) => {
    const todos = ANIMAIS[grupo.id]
    const novos = baralhar(todos.filter((id) => !recentes.includes(id)), aleatorio)
    // Dos que saíram há pouco, primeiro os mais antigos (o último tabuleiro fica para o fim)
    const velhos = todos.filter((id) => recentes.includes(id)).sort((x, y) => recentes.indexOf(y) - recentes.indexOf(x))
    return [...novos, ...velhos].slice(0, porGrupo).map((id) => ({ id, grupo: grupo.id }))
  })
  const exemplos = {}
  if (NIVEIS[escalao]?.exemplos) {
    for (const grupo of usados) {
      const outros = ANIMAIS[grupo.id].filter((id) => !animais.some((a) => a.id === id))
      exemplos[grupo.id] = baralhar(outros, aleatorio)[0]
    }
  }
  return {
    grupos: usados,
    animais: baralhar(animais, aleatorio),
    exemplos,
    recentes: [...animais.map((a) => a.id), ...recentes.filter((id) => !animais.some((a) => a.id === id))].slice(0, MAXIMO_RECENTES),
  }
}
