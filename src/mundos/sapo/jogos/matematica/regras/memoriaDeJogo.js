// ============================================================
// A memória da dificuldade de um mini-jogo da Matemática (o Cartão das
// contas, a Casinha dos números...), guardada no telemóvel com
// @capacitor/preferences: para cada idade, { nivel, certasSeguidas, historico }.
//
// É uma "fábrica": criarMemoria(...) devolve as funções de um jogo, cada um
// com a sua chave no telemóvel (cada jogo sobe e desce de dificuldade sozinho).
// As contas sorteadas entram na lista das que já saíram neste jogo de
// Matemática (contasDoJogo.js), para não se repetirem entre mini-jogos.
// ============================================================
import { Preferences } from '@capacitor/preferences'
import { contasUsadas, marcarComoUsada, sortearSemRepetirResposta } from './contasDoJogo'

/** O progresso de quem nunca jogou. */
export const PROGRESSO_INICIAL = { nivel: 0, certasSeguidas: 0, historico: [] }

/**
 * - chave: o início da chave no telemóvel (ex.: 'sapo:cartao' → 'sapo:cartao:5-6')
 * - niveis: os NIVEIS do jogo, por idade
 * - historico: quantas contas recentes se lembram
 * - sortearConta(escalao, nivel, historico, aleatorio, evitar) → { conta, historico }
 * - ajustarNivel(escalao, progresso, certaAPrimeira) → progresso novo
 * - assinatura(conta): a assinatura da conta, ou uma lista delas (ver contasDoJogo.js)
 */
export function criarMemoria({ chave, niveis, historico: tamanho, sortearConta, ajustarNivel, assinatura }) {
  const chaveDoProgresso = (escalao) => `${chave}:${escalao}`
  const ultimoNivel = (escalao) => (niveis[escalao] ?? Object.values(niveis)[0]).length - 1

  /** Aproveita o que estava guardado (texto JSON); sem nada ou estragado: do início. */
  function repararProgresso(escalao, texto) {
    if (!texto) return { ...PROGRESSO_INICIAL, historico: [] }
    try {
      const p = JSON.parse(texto)
      const inteiro = (n) => (Number.isInteger(n) && n >= 0 ? n : 0)
      return {
        nivel: Math.min(inteiro(p.nivel), ultimoNivel(escalao)),
        certasSeguidas: inteiro(p.certasSeguidas),
        historico: Array.isArray(p.historico) ? p.historico.filter((c) => typeof c === 'string').slice(-tamanho) : [],
      }
    } catch {
      return { ...PROGRESSO_INICIAL, historico: [] }
    }
  }

  function guardar(escalao, progresso) {
    // Não é preciso esperar que acabe de gravar: guarda em segundo plano
    Preferences.set({ key: chaveDoProgresso(escalao), value: JSON.stringify(progresso) })
    return progresso
  }

  return {
    repararProgresso,

    /** Lê o progresso de uma idade. */
    async lerProgresso(escalao) {
      const { value } = await Preferences.get({ key: chaveDoProgresso(escalao) })
      return repararProgresso(escalao, value)
    },

    /**
     * Sorteia a próxima conta (sem repetir as últimas nem as que já saíram
     * neste jogo de Matemática) e guarda o histórico. Devolve { conta, progresso }.
     */
    proximaConta(escalao, progresso, aleatorio = Math.random) {
      // (a regra de ouro: nem a conta nem o resultado são os da conta anterior)
      const sorteio = sortearSemRepetirResposta(() =>
        sortearConta(escalao, progresso.nivel, progresso.historico, aleatorio, contasUsadas()),
      )
      // (uma conta pode ter várias assinaturas: ex.: a casinha dupla tem duas contas)
      ;[assinatura(sorteio.conta)].flat().forEach(marcarComoUsada)
      return { conta: sorteio.conta, progresso: guardar(escalao, { ...progresso, historico: sorteio.historico }) }
    },

    /** Regista o fim de uma conta (certa à primeira ou não), ajusta o nível e guarda. */
    registarConta(escalao, progresso, certaAPrimeira) {
      return guardar(escalao, ajustarNivel(escalao, progresso, certaAPrimeira))
    },
  }
}
