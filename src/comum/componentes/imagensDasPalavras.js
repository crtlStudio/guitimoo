// ============================================================
// As imagens das palavras (a pasta icones_gerais), pelo nome: usadas no
// ImagemPalavra e noutros sítios (ex.: os desenhos das Sequências).
// ============================================================

// Todas as imagens da pasta icones_gerais. O import.meta.glob é do Vite: junta
// os ficheiros de uma pasta de uma vez, como se fizéssemos um import para cada.
// Fica um objeto { '../imagens/icones_gerais/gato.png': 'endereço da imagem', ... }.
const FICHEIROS = import.meta.glob('../imagens/icones_gerais/*.png', {
  eager: true,
  import: 'default',
})

// Imagens que também servem para outra palavra (nome do ficheiro → palavra).
// A imagem continua a responder pelo nome do ficheiro e passa a responder
// também pela outra palavra.
const OUTROS_NOMES = {
  carrinha: 'camiao',
  onda: 'mar',
  cino: 'sino',
  foguetao: 'foguete',
  uvas: 'uva',
  galinha: 'galo', // a imagem é um galo
  raio: 'trovao',
  bola_futebol: 'bola',
  bola_basquete: 'basquetebol',
  relogio: 'despertador', // a imagem é um despertador
  girasol: 'girassol',
  sapatinhas: 'sapatilhas',
  nascer_sol: 'nascer_do_sol',
  busola: 'bussola',
  semafro: 'semaforo',
  nota_musica: 'nota_musical',
  espiga_milho: 'milho',
  mala_viagem: 'mala',
  globo: 'planeta',
  trofeu: 'taca',
  semear: 'rebento',
  autocarro: 'transporte',
  carangueijo: 'caranguejo',
  corcodilo: 'crocodilo',
  dinosauro: 'dinossauro',
  fotografria: 'fotografia',
  hamburger: 'hamburguer',
  mota: 'motocicleta',
  oculos: 'oculos_protecao',
}

/** 'LEÃO' → 'leao': sem acentos e em minúsculas, como os nomes dos ficheiros. */
function chaveDaPalavra(palavra) {
  return palavra
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// { gato: 'endereço', camiao: 'endereço', ... }
const IMAGENS = {}
for (const [caminho, endereco] of Object.entries(FICHEIROS)) {
  const nome = caminho.split('/').pop().replace('.png', '')
  IMAGENS[nome] = endereco
  if (OUTROS_NOMES[nome]) IMAGENS[OUTROS_NOMES[nome]] = endereco
}

/** O endereço da imagem de uma palavra, ou null se ainda não houver imagem. */
export function imagemDaPalavra(palavra) {
  if (!palavra) return null
  return IMAGENS[chaveDaPalavra(palavra)] ?? null
}

