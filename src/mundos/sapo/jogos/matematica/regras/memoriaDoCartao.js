// ============================================================
// Memória do Cartão das contas, guardada no telemóvel: para cada idade
// ('5-6', '7-8'; no Fácil não há cartão), { nivel, certasSeguidas, historico }.
// As funções vêm da "fábrica" memoriaDeJogo.js, com a chave do cartão.
// ============================================================
import { HISTORICO, NIVEIS, ajustarNivel, sortearConta } from './cartao'
import { assinaturaDoCartao } from './contasDoJogo'
import { criarMemoria } from './memoriaDeJogo'

export { PROGRESSO_INICIAL } from './memoriaDeJogo'

export const { repararProgresso, lerProgresso, proximaConta, registarConta } = criarMemoria({
  chave: 'sapo:cartao',
  niveis: NIVEIS,
  historico: HISTORICO,
  sortearConta,
  ajustarNivel,
  assinatura: assinaturaDoCartao,
})
