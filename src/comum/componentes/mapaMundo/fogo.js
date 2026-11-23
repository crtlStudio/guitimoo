// ============================================================
// As contas do fogo de artifício (sem ecrã): onde e quando rebenta cada
// foguete. O desenho está em FogoDeArtificio.jsx.
// ============================================================

// Os sítios onde os foguetes rebentam (em % do palco) e as cores de cada um.
// Ficam no céu, à volta da ilha, para não taparem o caminho das pedras.
// Usam-se por esta ordem, e volta-se ao início se houver mais explosões.
const SITIOS = [
  { x: 22, y: 22, cores: ['#ffcc00', '#ff6a00', '#ff2d55'] },
  { x: 78, y: 18, cores: ['#00a2ff', '#7b2dff', '#00e0c6'] },
  { x: 50, y: 12, cores: ['#ff2d8a', '#ffcc00', '#ff6a00'] },
  { x: 35, y: 30, cores: ['#18c938', '#ffcc00', '#00a2ff'] },
  { x: 66, y: 32, cores: ['#a020f0', '#ff2d55', '#ffcc00'] },
  { x: 14, y: 12, cores: ['#00e0c6', '#ffffff', '#00a2ff'] },
  { x: 86, y: 30, cores: ['#ff6a00', '#ffcc00', '#ffffff'] },
  { x: 42, y: 16, cores: ['#7b2dff', '#ff2d8a', '#00e0c6'] },
]

export const FAISCAS = 20 // faíscas em cada explosão
export const SUBIDA = 0.5 // o foguete demora isto a subir (segundos)
export const ESTOURO = 1.1 // as faíscas demoram isto a espalhar-se e a apagar
const POR_SEGUNDO = 2 // quantas explosões por segundo (mais ou menos)

/**
 * As explosões para um fogo de artifício que dura `duracao` segundos:
 * espalhadas por igual, de modo que a última se apaga mesmo no fim.
 *   explosoes(5.7) → 11 explosões, a 1.ª logo no início e a última a 4,1 s
 */
export function explosoes(duracao) {
  const quantas = Math.max(3, Math.round(duracao * POR_SEGUNDO))
  const ultimaComeca = Math.max(0, duracao - SUBIDA - ESTOURO)
  return Array.from({ length: quantas }, (_, k) => ({
    ...SITIOS[k % SITIOS.length],
    atraso: (k * ultimaComeca) / (quantas - 1),
  }))
}
