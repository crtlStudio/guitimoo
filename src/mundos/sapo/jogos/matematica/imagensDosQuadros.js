// ============================================================
// As imagens que os jogos de "quadros" usam (o Puzzle e o Encontra os
// números), pelo nome que as zonas usam (ver ZONAS em regras/puzzle.js).
// Todas são 16:9. Para juntar uma imagem nova: pô-la em ../../imagens/,
// importá-la aqui, dar-lhe um nome em IMAGENS e acrescentar as suas zonas
// em ZONAS (a rotação das imagens passa a incluí-la sozinha).
// ============================================================
import fundoDaIlha from '../../imagens/fundo_mundo.webp'
import imagemDoCharco from '../../imagens/puzzle 1.jpg'
import imagemDoSalto from '../../imagens/puzzle2.jpg'
import imagemDaFloresta from '../../imagens/puzzle3.webp'

export const IMAGENS = {
  ilha: fundoDaIlha, // a ilha do sapo
  charco: imagemDoCharco, // o charco com muitos sapos
  salto: imagemDoSalto, // o sapo a saltar por cima do tronco
  floresta: imagemDaFloresta, // o sapo de capacete a saltar os troncos na floresta
}

/** O endereço da imagem de uma zona ({ imagem: 'charco', ... }). */
export const imagemDaZona = (zona) => IMAGENS[zona?.imagem] ?? fundoDaIlha
